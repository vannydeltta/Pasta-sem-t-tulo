import * as React from "react"

export function Select({ children, ...props }) {
  return <select {...props}>{children}</select>
}

export function SelectContent({ children, ...props }) {
  return <div {...props}>{children}</div>
}

export function SelectItem({ children, ...props }) {
  return <option {...props}>{children}</option>
}

export function SelectTrigger({ children, ...props }) {
  return <button {...props}>{children}</button>
}

export function SelectValue({ children, ...props }) {
  return <span {...props}>{children}</span>
}