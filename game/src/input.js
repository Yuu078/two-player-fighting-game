// Ember Duel — input.js
// One clear job: keyboard state plus the on-screen mouse buttons, so the
// game is playable with keyboard alone or with a mouse for player two.

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    this.mouseButtons = [];
    this.onFirstGesture = null;
    this.gestureFired = false;
    window.addEventListener('keydown', (event) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.code);
      this.held.add(event.code);
      this.noteGesture();
    });
    window.addEventListener('keyup', (event) => this.held.delete(event.code));
    window.addEventListener('blur', () => { this.held.clear(); this.pressed.clear(); });
    canvas.addEventListener('mousedown', (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) * (canvas.width / rect.width);
      const y = (event.clientY - rect.top) * (canvas.height / rect.height);
      for (const button of this.mouseButtons) {
        if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
          this.pressed.add(button.code);
          this.held.add(button.code);
        }
      }
      this.noteGesture();
    });
    window.addEventListener('mouseup', () => {
      for (const button of this.mouseButtons) this.held.delete(button.code);
    });
  }

  noteGesture() {
    if (!this.gestureFired) {
      this.gestureFired = true;
      if (this.onFirstGesture) this.onFirstGesture();
    }
  }

  isHeld(code) { return this.held.has(code); }
  wasPressed(code) { return this.pressed.has(code); }
  endFrame() { this.pressed.clear(); }

  registerMouseButton(button) { this.mouseButtons.push(button); }
}
