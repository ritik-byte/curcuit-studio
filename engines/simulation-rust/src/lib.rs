use std::cell::RefCell;
mod circuit;

const OK: i32 = 0;
const INVALID_STATE: i32 = 1;
const INVALID_ARGUMENT: i32 = 2;
const STALE_COMMAND: i32 = 3;
const TIME_ERROR: i32 = 4;
const LIMIT: i32 = 5;

#[derive(Clone, Copy, PartialEq)]
#[repr(u32)]
enum State {
    Created = 0,
    Ready = 1,
    Running = 2,
    Paused = 3,
    Stopped = 4,
    Failed = 5,
}

struct Core {
    state: State,
    cycle: u64,
    generation: u64,
    sequence: u64,
    max_cycles: u64,
    last_command: Option<(u64, u32, i32)>,
    inputs: Vec<Input>,
    last_input: Option<Input>,
    button: u32,
}

#[derive(Clone, Copy, PartialEq, Eq)]
struct Input {
    id: u64,
    at: u64,
    pressed: u32,
}

impl Core {
    const fn new() -> Self {
        Self {
            state: State::Created,
            cycle: 0,
            generation: 0,
            sequence: 0,
            max_cycles: 0,
            last_command: None,
            inputs: Vec::new(),
            last_input: None,
            button: 0,
        }
    }

    fn configure(&mut self, max_cycles: u64) -> i32 {
        if max_cycles == 0 || max_cycles > 960_000_000 {
            return INVALID_ARGUMENT;
        }
        if self.state != State::Created {
            return INVALID_STATE;
        }
        self.max_cycles = max_cycles;
        self.state = State::Ready;
        self.generation = 1;
        OK
    }

    fn command(&mut self, id: u64, kind: u32) -> i32 {
        if !(1..=5).contains(&kind) {
            return INVALID_ARGUMENT;
        }
        if id == 0 {
            return STALE_COMMAND;
        }
        if let Some((previous_id, previous_kind, result)) = self.last_command {
            if id == previous_id && kind == previous_kind {
                return result;
            }
            if id <= previous_id {
                return STALE_COMMAND;
            }
        }
        let next = match (kind, self.state) {
            (1, State::Ready) | (3, State::Paused) => Some(State::Running),
            (2, State::Running) => Some(State::Paused),
            (4, State::Ready | State::Running | State::Paused) => Some(State::Stopped),
            (5, state) if state != State::Created => Some(State::Ready),
            _ => None,
        };
        let result = if let Some(next) = next {
            if kind == 5 {
                if self.generation == u64::MAX {
                    self.state = State::Failed;
                    self.last_command = Some((id, kind, LIMIT));
                    return LIMIT;
                }
                self.generation += 1;
                self.cycle = 0;
                self.sequence = 0;
                self.inputs.clear();
                self.last_input = None;
                self.button = 0;
            }
            self.state = next;
            OK
        } else {
            INVALID_STATE
        };
        self.last_command = Some((id, kind, result));
        result
    }

    fn commit_step(&mut self, cycle: u64) -> i32 {
        if self.state != State::Running {
            return INVALID_STATE;
        }
        if cycle <= self.cycle {
            return TIME_ERROR;
        }
        if cycle > self.max_cycles {
            self.state = State::Failed;
            return LIMIT;
        }
        self.cycle = cycle;
        OK
    }

    fn next_sequence(&mut self) -> u64 {
        // Zero is an invalid sequence and indicates the bounded trace limit.
        if self.sequence >= 100_000 || self.state == State::Created {
            self.state = State::Failed;
            return 0;
        }
        self.sequence += 1;
        self.sequence
    }
}

thread_local! {
    // No raw pointers, callbacks into a borrowed core, shared mutable statics,
    // or host imports. Each WASM instance owns its run.
    static CORE: RefCell<Core> = const { RefCell::new(Core::new()) };
}

#[no_mangle]
pub extern "C" fn configure(max_cycles: u64) -> i32 {
    CORE.with_borrow_mut(|core| core.configure(max_cycles))
}
#[no_mangle]
pub extern "C" fn command(id: u64, kind: u32) -> i32 {
    CORE.with_borrow_mut(|core| core.command(id, kind))
}
#[no_mangle]
pub extern "C" fn state() -> u32 {
    CORE.with_borrow(|core| core.state as u32)
}
#[no_mangle]
pub extern "C" fn cycle() -> u64 {
    CORE.with_borrow(|core| core.cycle)
}
#[no_mangle]
pub extern "C" fn step_budget(requested: u64) -> u64 {
    CORE.with_borrow(|core| {
        if core.state != State::Running || requested <= core.cycle {
            0
        } else {
            requested.min(core.max_cycles).min(
                core.inputs
                    .first()
                    .map_or(u64::MAX, |input| input.at.max(core.cycle)),
            )
        }
    })
}
#[no_mangle]
pub extern "C" fn generation() -> u64 {
    CORE.with_borrow(|core| core.generation)
}
#[no_mangle]
pub extern "C" fn commit_step(cycle: u64) -> i32 {
    CORE.with_borrow_mut(|core| core.commit_step(cycle))
}
#[no_mangle]
pub extern "C" fn next_sequence() -> u64 {
    CORE.with_borrow_mut(|core| core.next_sequence())
}

#[no_mangle]
pub extern "C" fn fail_engine() {
    CORE.with_borrow_mut(|core| core.state = State::Failed);
}

#[no_mangle]
pub extern "C" fn input(generation: u64, id: u64, at: u64, pressed: u32) -> i32 {
    CORE.with_borrow_mut(|core| {
        if generation != core.generation || id == 0 {
            return STALE_COMMAND;
        }
        if !matches!(core.state, State::Running | State::Paused) {
            return INVALID_STATE;
        }
        if pressed > 1 || at > core.max_cycles {
            return INVALID_ARGUMENT;
        }
        let input = Input { id, at, pressed };
        if let Some(last) = core.last_input {
            if input == last {
                return OK;
            }
            if id <= last.id {
                return STALE_COMMAND;
            }
        }
        if at < core.cycle {
            return TIME_ERROR;
        }
        if core.inputs.len() >= 1024 {
            return LIMIT;
        }
        core.last_input = Some(input);
        let pos = core
            .inputs
            .partition_point(|other| (other.at, other.id) < (at, id));
        core.inputs.insert(pos, input);
        OK
    })
}
#[no_mangle]
pub extern "C" fn input_due() -> u64 {
    CORE.with_borrow_mut(|core| {
        if core
            .inputs
            .first()
            .is_none_or(|input| input.at > core.cycle)
        {
            return 0;
        }
        let input = core.inputs.remove(0);
        core.button = input.pressed;
        input.id
    })
}
#[no_mangle]
pub extern "C" fn button() -> u32 {
    CORE.with_borrow(|core| core.button)
}
#[no_mangle]
pub extern "C" fn resolve_d2(drive: u32) -> u32 {
    CORE.with_borrow_mut(|core| {
        if drive > 3 || (core.button == 1 && drive == 1) {
            core.state = State::Failed;
            return 3; // contention, distinct from unknown/floating = 2
        }
        if core.button == 1 || drive == 0 {
            0
        } else if drive == 2 {
            2
        } else {
            1
        }
    })
}
