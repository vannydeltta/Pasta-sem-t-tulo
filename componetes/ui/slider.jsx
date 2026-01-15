import * as React from "react"

export function Slider({ ...props }) {
  return <input type="range" {...props} />
}