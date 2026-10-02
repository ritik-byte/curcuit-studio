use std::cell::RefCell;

// Ideal mechanical observations. Time is always the AVR instruction boundary.
struct Robotics {
    mask: u32,
    divisor: i32,
    enabled: bool,
    drives: [u32; 2],
    rise: Option<u64>,
    servo: i32,
    steps: i32,
    relay: bool,
}
impl Robotics {
    const fn new() -> Self {
        Self {
            mask: 0,
            divisor: 1,
            enabled: true,
            drives: [2, 2],
            rise: None,
            servo: 9000,
            steps: 0,
            relay: false,
        }
    }
    fn reset(&mut self) {
        let (mask, divisor, enabled) = (self.mask, self.divisor, self.enabled);
        *self = Self::new();
        self.mask = mask;
        self.divisor = divisor;
        self.enabled = enabled;
    }
    fn observe(&mut self, cycle: u64, pin: u32, drive: u32) -> i32 {
        if drive > 3 || !(12..=13).contains(&pin) {
            return -2;
        }
        let index = (pin - 12) as usize;
        let previous = self.drives[index];
        self.drives[index] = drive;
        if pin == 12 || previous == drive {
            return 0;
        }
        let mut changes = 0;
        if self.mask & 1 != 0 {
            if drive == 1 {
                self.rise = Some(cycle);
            } else if let Some(rise) = self.rise.take() {
                if let Some(width) = cycle.checked_sub(rise) {
                    if drive == 0 && (6400..=41600).contains(&width) {
                        let angle = (width.saturating_sub(8000).min(32000) * 18000 / 32000) as i32;
                        if angle != self.servo {
                            self.servo = angle;
                            changes |= 1;
                        }
                    }
                }
            }
        }
        if self.mask & 2 != 0 {
            let on = drive == 1;
            if on != self.relay {
                self.relay = on;
                changes |= 2;
            }
        }
        if self.mask & 4 != 0 && drive == 1 && self.enabled {
            if self.drives[0] > 1 {
                return -3;
            }
            let delta = 16 / self.divisor * if self.drives[0] == 1 { 1 } else { -1 };
            if let Some(next) = self.steps.checked_add(delta) {
                self.steps = next;
                changes |= 4;
            } else {
                return -5;
            }
        }
        changes
    }
}
thread_local! {static ROBOTICS:RefCell<Robotics>=const{RefCell::new(Robotics::new())};}
#[no_mangle]
pub extern "C" fn robotics_configure(mask: u32, divisor: i32, enabled: u32) -> i32 {
    if mask > 7 || ![1, 2, 4, 8, 16].contains(&divisor) || enabled > 1 {
        return 2;
    }
    ROBOTICS.with_borrow_mut(|r| {
        r.mask = mask;
        r.divisor = divisor;
        r.enabled = enabled == 1;
        r.reset();
    });
    0
}
#[no_mangle]
pub extern "C" fn robotics_reset() {
    ROBOTICS.with_borrow_mut(Robotics::reset);
}
#[no_mangle]
pub extern "C" fn robotics_observe(cycle: u64, pin: u32, drive: u32) -> i32 {
    ROBOTICS.with_borrow_mut(|r| r.observe(cycle, pin, drive))
}
#[no_mangle]
pub extern "C" fn robotics_servo() -> i32 {
    ROBOTICS.with_borrow(|r| r.servo)
}
#[no_mangle]
pub extern "C" fn robotics_steps() -> i32 {
    ROBOTICS.with_borrow(|r| r.steps)
}
#[no_mangle]
pub extern "C" fn robotics_relay() -> u32 {
    ROBOTICS.with_borrow(|r| u32::from(r.relay))
}
