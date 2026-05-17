package main

import "testing"

func TestGreet(t *testing.T) {
	if got := greet("world"); got != "hello, world" {
		t.Errorf("greet() = %q, want %q", got, "hello, world")
	}
}
