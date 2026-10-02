use std::cell::RefCell;

// Unique terminals, never aliases across distinct MCU signal or supply pins.
// 0 D13, 1 D2, 2 GND, 3/4 LED, 5/6 resistor, 7/8 contact,
// 9 5V, 10 3V3, 11..18 ADC0..7, 19..21 pot, 22..24 LDR,
// 25..27 PIR, 28/29 active buzzer. See hardware.ts for endpoint identities.
struct Hardware {
    nets: [usize; 64],
    mask: u32,
}
impl Hardware {
    fn new(mask: u32) -> Self {
        Self {
            nets: std::array::from_fn(|i| i),
            mask,
        }
    }
    fn join(&mut self, a: usize, b: usize) {
        let from = self.nets[a];
        let to = self.nets[b];
        for net in &mut self.nets {
            if *net == from {
                *net = to;
            }
        }
    }
    fn equal(&self, a: usize, b: usize) -> bool {
        self.nets[a] == self.nets[b]
    }
    fn channel(&self, kind: u32) -> i32 {
        let pin = if kind == 1 { 20 } else { 23 };
        (0..8)
            .find(|i| self.equal(11 + i, pin))
            .map_or(-1, |i| i as i32)
    }
    fn supply(&self, kind: u32) -> u32 {
        let pin = if kind == 1 { 19 } else { 22 };
        if self.equal(pin, 9) {
            5000
        } else if self.equal(pin, 10) {
            3300
        } else {
            0
        }
    }
    fn matches(&self, other: &Self) -> bool {
        (0..64).all(|a| (0..64).all(|b| self.equal(a, b) == other.equal(a, b)))
    }
    fn validate(&self) -> i32 {
        if self.mask & 1 == 0 {
            return 10;
        }
        if self.equal(9, 2) || self.equal(10, 2) || self.equal(9, 10) || self.equal(0, 2) {
            return 11;
        }
        if (self.mask & (8 | 16 | 32)).count_ones() > 1 {
            return 16;
        }
        let led = self.mask & 2 != 0;
        let resistor = self.mask & 4 != 0;
        if resistor && self.equal(5, 6) || led && self.equal(0, 3) && self.equal(4, 2) {
            return 14;
        }
        if led != resistor {
            return 10;
        }
        let mut base = Self::new(self.mask);
        if self.mask & 512 != 0 {
            if !self.equal(30, 9) || !self.equal(32, 2) {
                return 17;
            }
            if !self.equal(31, 0) {
                return 21;
            }
            base.join(30, 9);
            base.join(32, 2);
            base.join(31, 0);
        }
        if self.mask & 1024 != 0 {
            if !self.equal(33, 9) || !self.equal(35, 2) {
                return 17;
            }
            if !self.equal(34, 0) {
                return 21;
            }
            base.join(33, 9);
            base.join(35, 2);
            base.join(34, 0);
        }
        let motor_mask = 2048 | 4096 | 8192;
        if self.mask & motor_mask != 0 {
            if self.mask & motor_mask != motor_mask {
                return 20;
            }
            if self.equal(60, 2) || self.equal(60, 9) || self.equal(60, 10) {
                return 11;
            }
            for (a, b) in [(48, 9), (49, 2), (55, 2), (54, 60), (61, 2)] {
                if !self.equal(a, b) {
                    return 17;
                }
                base.join(a, b);
            }
            for (a, b) in [
                (44, 9),
                (45, 9),
                (46, 0),
                (47, 39),
                (50, 59),
                (51, 58),
                (52, 57),
                (53, 56),
            ] {
                if !self.equal(a, b) {
                    return 21;
                }
                base.join(a, b);
            }
            for pin in [40, 41, 42, 43] {
                if self.equal(pin, 2) {
                    base.join(pin, 2);
                } else if self.equal(pin, 9) {
                    base.join(pin, 9);
                }
            }
            if self.microstep() == 0 {
                return 22;
            }
        }
        if self.mask & (8 | 16) != 0 {
            if self.equal(1, 7) && self.equal(8, 2) {
                base.join(1, 7);
                base.join(8, 2);
            } else if self.equal(1, 8) && self.equal(7, 2) {
                base.join(1, 8);
                base.join(7, 2);
            } else {
                return 13;
            }
        }
        if self.mask & 32 != 0 {
            if !self.equal(25, 9) || !self.equal(27, 2) {
                return 17;
            }
            if !self.equal(26, 1) {
                return 13;
            }
            base.join(25, 9);
            base.join(27, 2);
            base.join(26, 1);
        }
        for (kind, bit, vcc, sig, gnd) in [(1, 64, 19, 20, 21), (2, 128, 22, 23, 24)] {
            if self.mask & bit == 0 {
                continue;
            }
            let supply = self.supply(kind);
            if supply == 0 || !self.equal(gnd, 2) {
                return 17;
            }
            let channel = self.channel(kind);
            if channel < 0 {
                return 18;
            }
            base.join(vcc, if supply == 5000 { 9 } else { 10 });
            base.join(gnd, 2);
            base.join(sig, 11 + channel as usize);
        }
        if self.mask & 192 == 192 && self.channel(1) == self.channel(2) {
            return 19;
        }
        if self.mask & 256 != 0 {
            if !self.equal(28, 0) || !self.equal(29, 2) {
                return 15;
            }
            base.join(28, 0);
            base.join(29, 2);
        }
        if !led {
            return if self.matches(&base) { 0 } else { 15 };
        }
        for (r1, r2) in [(5, 6), (6, 5)] {
            for reversed in [false, true] {
                let (a, k) = if reversed { (4, 3) } else { (3, 4) };
                for pairs in [[(0, r1), (r2, a), (k, 2)], [(0, a), (k, r1), (r2, 2)]] {
                    let mut candidate = Self {
                        nets: base.nets,
                        mask: base.mask,
                    };
                    for (x, y) in pairs {
                        candidate.join(x, y);
                    }
                    if self.matches(&candidate) {
                        return if reversed { 12 } else { 0 };
                    }
                }
            }
        }
        15
    }
    fn microstep(&self) -> i32 {
        let bits = u32::from(self.equal(41, 9))
            | u32::from(self.equal(42, 9)) << 1
            | u32::from(self.equal(43, 9)) << 2;
        match bits {
            0 => 1,
            1 => 2,
            2 => 4,
            3 => 8,
            7 => 16,
            _ => 0,
        }
    }
}
thread_local! {static HARDWARE:RefCell<Hardware>=RefCell::new(Hardware::new(0));}
#[no_mangle]
pub extern "C" fn hardware_clear(mask: u32) {
    HARDWARE.with_borrow_mut(|h| *h = Hardware::new(mask));
}
#[no_mangle]
pub extern "C" fn hardware_wire(a: u32, b: u32) -> i32 {
    if a >= 64 || b >= 64 {
        return 2;
    }
    HARDWARE.with_borrow_mut(|h| h.join(a as usize, b as usize));
    0
}
#[no_mangle]
pub extern "C" fn hardware_validate() -> i32 {
    HARDWARE.with_borrow(Hardware::validate)
}
#[no_mangle]
pub extern "C" fn hardware_channel(kind: u32) -> i32 {
    HARDWARE.with_borrow(|h| h.channel(kind))
}
#[no_mangle]
pub extern "C" fn hardware_supply(kind: u32) -> u32 {
    HARDWARE.with_borrow(|h| h.supply(kind))
}
#[no_mangle]
pub extern "C" fn hardware_microstep() -> i32 {
    HARDWARE.with_borrow(Hardware::microstep)
}
#[no_mangle]
pub extern "C" fn hardware_motor_enabled() -> u32 {
    HARDWARE.with_borrow(|h| u32::from(!h.equal(40, 9)))
}
