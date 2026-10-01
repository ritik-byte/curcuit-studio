use std::cell::RefCell;

// Terminals: D13, D2, GND, LED A/K, resistor 1/2, button 1/2.
struct Nets {
    groups: [usize; 9],
    mask: u32,
}
impl Nets {
    const fn new(mask: u32) -> Self {
        Self {
            groups: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            mask,
        }
    }
    fn join(&mut self, a: usize, b: usize) {
        let from = self.groups[a];
        let to = self.groups[b];
        for group in &mut self.groups {
            if *group == from {
                *group = to;
            }
        }
    }
    fn equal(&self, a: usize, b: usize) -> bool {
        self.groups[a] == self.groups[b]
    }
    fn matches(&self, pairs: &[(usize, usize)]) -> bool {
        let mut expected = Self::new(15);
        for &(a, b) in pairs {
            expected.join(a, b);
        }
        (0..9).all(|a| (0..9).all(|b| self.equal(a, b) == expected.equal(a, b)))
    }
    fn validate(&self) -> i32 {
        if self.mask & 1 == 0 {
            return 10;
        }
        if self.equal(0, 2) {
            return 11;
        }
        if self.mask != 15 {
            let has_led = (self.mask & 2) != 0;
            let has_resistor = (self.mask & 4) != 0;
            let has_input = (self.mask & 8) != 0;

            if (has_resistor && self.equal(5, 6))
                || (has_led && self.equal(0, 3) && self.equal(4, 2))
            {
                return 14;
            }
            if has_input {
                let button_connected = (self.equal(1, 7) && self.equal(8, 2))
                    || (self.equal(1, 8) && self.equal(7, 2));
                if !button_connected {
                    return 13;
                }
            }
            if has_led != has_resistor {
                return 10;
            }
            if has_led && has_resistor {
                let mut valid_series = false;
                let mut reversed_series = false;
                for (r1, r2) in [(5, 6), (6, 5)] {
                    for reversed in [false, true] {
                        let (a, k) = if reversed { (4, 3) } else { (3, 4) };
                        for series in [[(0, r1), (r2, a), (k, 2)], [(0, a), (k, r1), (r2, 2)]] {
                            let mut exp = Self::new(self.mask);
                            for &(x, y) in &series {
                                exp.join(x, y);
                            }
                            if has_input {
                                exp.join(1, 7);
                                exp.join(8, 2);
                            }
                            if (0..9).all(|x| (0..9).all(|y| self.equal(x, y) == exp.equal(x, y))) {
                                if reversed {
                                    reversed_series = true;
                                } else {
                                    valid_series = true;
                                }
                            }
                        }
                    }
                }
                if reversed_series && !valid_series {
                    return 12;
                }
                if !valid_series {
                    return 15;
                }
            }
            return 0;
        }
        if self.equal(5, 6) || (self.equal(0, 3) && self.equal(4, 2)) {
            return 14;
        }
        let button = if self.equal(1, 7) && self.equal(8, 2) {
            [(1, 7), (8, 2)]
        } else if self.equal(1, 8) && self.equal(7, 2) {
            [(1, 8), (7, 2)]
        } else {
            return 13;
        };
        for (r1, r2) in [(5, 6), (6, 5)] {
            for reversed in [false, true] {
                let (a, k) = if reversed { (4, 3) } else { (3, 4) };
                for series in [[(0, r1), (r2, a), (k, 2)], [(0, a), (k, r1), (r2, 2)]] {
                    let pairs = [series[0], series[1], series[2], button[0], button[1]];
                    if self.matches(&pairs) {
                        return if reversed { 12 } else { 0 };
                    }
                }
            }
        }
        15 // unsupported branch, short, or incomplete series motif
    }
}
thread_local! { static NETS: RefCell<Nets> = const { RefCell::new(Nets::new(0)) }; }
#[no_mangle]
pub extern "C" fn net_clear(mask: u32) {
    NETS.with_borrow_mut(|nets| *nets = Nets::new(mask));
}
#[no_mangle]
pub extern "C" fn net_wire(a: u32, b: u32) -> i32 {
    if a >= 9 || b >= 9 {
        return 2;
    }
    NETS.with_borrow_mut(|nets| nets.join(a as usize, b as usize));
    0
}
#[no_mangle]
pub extern "C" fn net_validate() -> i32 {
    NETS.with_borrow(Nets::validate)
}
