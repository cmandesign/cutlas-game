export class StateMachine {
  constructor(owner, initialState, states) {
    this.owner = owner;
    this.states = new Map();
    this.currentState = null;
    this.previousState = null;

    for (const [name, state] of Object.entries(states)) {
      this.states.set(name, state);
    }

    if (initialState) {
      this.transition(initialState);
    }
  }

  get currentStateName() {
    for (const [name, state] of this.states) {
      if (state === this.currentState) return name;
    }
    return null;
  }

  transition(name) {
    if (!this.states.has(name)) {
      console.warn(`State "${name}" not found`);
      return;
    }

    if (this.currentState && this.currentState.exit) {
      this.currentState.exit(this.owner);
    }

    this.previousState = this.currentState;
    this.currentState = this.states.get(name);

    if (this.currentState.enter) {
      this.currentState.enter(this.owner);
    }
  }

  update(dt) {
    if (this.currentState && this.currentState.update) {
      this.currentState.update(this.owner, dt);
    }
  }
}
