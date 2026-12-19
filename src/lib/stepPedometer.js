// Browser DeviceMotionEvent accelerometer step-peak detector (works on iOS & Android mobile browsers).
// Uses orientation-invariant vector magnitude + adaptive gravity baseline + refractory peak-valley detection.

export function isMotionSensorSupported() {
  return typeof window !== 'undefined' && 'DeviceMotionEvent' in window
}

export function needsIOSMotionPermission() {
  return (
    typeof window !== 'undefined' &&
    typeof window.DeviceMotionEvent !== 'undefined' &&
    typeof window.DeviceMotionEvent.requestPermission === 'function'
  )
}

export function extractAccelerationMagnitude(event) {
  const acc = event?.accelerationIncludingGravity || event?.acceleration
  if (!acc) return null
  const x = typeof acc.x === 'number' ? acc.x : null
  const y = typeof acc.y === 'number' ? acc.y : null
  const z = typeof acc.z === 'number' ? acc.z : null
  if (x === null && y === null && z === null) return null
  const nx = x || 0
  const ny = y || 0
  const nz = z || 0
  return Math.sqrt(nx * nx + ny * ny + nz * nz)
}

/**
 * Creates a lightweight pedometer step-peak detector.
 * Processes (magnitude, timestampMs) samples and invokes onStep(totalSessionSteps) on each valid step.
 */
export function createStepPeakDetector({
  onStep,
  minStepIntervalMs = 320,
  peakThreshold = 1.45,
  valleyThreshold = 0.45,
} = {}) {
  let gravity = null
  let smoothWindow = []
  let armed = true
  let lastStepAt = 0
  let stepCount = 0

  function processSample(magnitude, timestampMs = Date.now()) {
    if (typeof magnitude !== 'number' || Number.isNaN(magnitude)) return false

    if (gravity === null) {
      gravity = magnitude
      return false
    }

    // Low-pass filter isolates gravity baseline regardless of phone pocket/hand angle
    gravity = 0.9 * gravity + 0.1 * magnitude
    const dynamicAcc = magnitude - gravity

    smoothWindow.push(dynamicAcc)
    if (smoothWindow.length > 3) smoothWindow.shift()
    const smoothed = smoothWindow.reduce((sum, v) => sum + v, 0) / smoothWindow.length

    if (!armed && smoothed < valleyThreshold) {
      armed = true
    }

    if (armed && smoothed >= peakThreshold && timestampMs - lastStepAt >= minStepIntervalMs) {
      armed = false
      lastStepAt = timestampMs
      stepCount += 1
      if (typeof onStep === 'function') {
        onStep(stepCount)
      }
      return true
    }

    return false
  }

  function processEvent(event, timestampMs = Date.now()) {
    const mag = extractAccelerationMagnitude(event)
    if (mag === null) return false
    return processSample(mag, timestampMs)
  }

  function reset() {
    gravity = null
    smoothWindow = []
    armed = true
    lastStepAt = 0
    stepCount = 0
  }

  function getStepCount() {
    return stepCount
  }

  return {
    processSample,
    processEvent,
    reset,
    getStepCount,
  }
}
