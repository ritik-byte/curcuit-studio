package api

import (
	worker "circuitstudio/buildworker"
	"context"
	"fmt"
	"testing"
	"time"
)

func TestCompletedHistoryDoesNotBlockNewBuilds(t *testing.T) {
	s := New(t.TempDir(), func(context.Context, []byte) worker.Result { return worker.Result{State: "failed"} })
	defer s.Close()
	token := session(t, s)
	s.mu.Lock()
	for i := 0; i < 32; i++ {
		ctx, cancel := context.WithCancel(s.ctx)
		id := fmt.Sprint(i)
		state := "succeeded"
		if i == 0 {
			state = "running"
		}
		s.jobs[id] = &Job{ID: id, owner: token, State: state, expires: time.Now().Add(time.Hour + time.Duration(i)*time.Second), lease: time.Now().Add(time.Minute), ctx: ctx, cancel: cancel}
	}
	s.mu.Unlock()
	if got := request(s, "POST", "/api/builds", token, `{"source":"hello"}`); got.Code != 202 {
		t.Fatal(got.Code, got.Body)
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if len(s.jobs) != 32 || s.jobs["0"] == nil || s.jobs["1"] != nil || s.jobs["31"] == nil {
		t.Fatal("must evict only oldest completed result")
	}
}
