package main

import (
	worker "circuitstudio/buildworker"
	"circuitstudio/buildworker/api"
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	w := worker.New("/var/lib/circuitstudio/jobs")
	app, err := api.NewTargetsForOrigin("/var/lib/circuitstudio/app", w.BuildTarget, os.Getenv("BYTELAB_PUBLIC_ORIGIN"))
	if err != nil {
		log.Fatal(err)
	}
	defer app.Close()
	if err := w.Recover(); err != nil {
		log.Fatal(err)
	}
	server := &http.Server{Addr: "127.0.0.1:8787", Handler: app, ReadHeaderTimeout: 3 * time.Second, ReadTimeout: 10 * time.Second, WriteTimeout: 10 * time.Second, IdleTimeout: 30 * time.Second, MaxHeaderBytes: 16384}
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	go func() {
		<-quit
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		server.Shutdown(ctx)
	}()
	log.Print("ByteLab listening on http://127.0.0.1:8787")
	if err := server.ListenAndServe(); err != http.ErrServerClosed {
		log.Fatal(err)
	}
}
