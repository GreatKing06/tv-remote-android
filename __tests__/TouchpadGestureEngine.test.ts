import { TouchpadGestureEngine } from '../src/services/touchpad/TouchpadGestureEngine';

describe('TouchpadGestureEngine', () => {
  it('accumulates small deltas until the gesture threshold is reached', () => {
    const engine = new TouchpadGestureEngine(1, 20);

    expect(engine.addDelta(6, 0)).toEqual([]);
    expect(engine.addDelta(6, 0)).toEqual([]);
    expect(engine.addDelta(8, 0)).toEqual(['DPAD_RIGHT']);
  });

  it('emits D-Pad directions for horizontal and vertical movement', () => {
    const engine = new TouchpadGestureEngine();

    expect(engine.processGesture(-30, 0)).toEqual(['DPAD_LEFT']);
    expect(engine.processGesture(0, 30)).toEqual(['DPAD_DOWN']);
  });

  it('can be reset', () => {
    const engine = new TouchpadGestureEngine();
    engine.addDelta(100, 0);
    engine.reset();

    expect(engine.addDelta(5, 0)).toEqual([]);
  });
});
