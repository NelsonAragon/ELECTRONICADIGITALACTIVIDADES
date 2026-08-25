'use client'

import { useMemo, useState } from 'react'
import { AlertTriangle, Binary, Check, Cpu, GitBranch, RotateCcw, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Base = 2 | 8 | 10 | 16
type WordSize = 8 | 16 | 32 | 64

const HEX_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F']
const baseOptions: { value: Base; label: string }[] = [
  { value: 2, label: 'Binario' },
  { value: 8, label: 'Octal' },
  { value: 10, label: 'Decimal' },
  { value: 16, label: 'Hexadecimal' },
]

function charToValue(char: string) {
  const upper = char.toUpperCase()
  for (let index = 0; index < HEX_DIGITS.length; index += 1) {
    if (HEX_DIGITS[index] === upper) return index
  }
  return -1
}

function fromAnyBase(input: string, base: Base) {
  let total = 0
  for (let index = 0; index < input.length; index += 1) {
    const digit = charToValue(input[index])
    if (digit < 0 || digit >= base) return null
    total = total * base + digit
  }
  return total
}

function toBase10(value: number, base: Base) {
  if (value === 0) return '0'
  const digits: string[] = []
  let remaining = value
  while (remaining > 0) {
    const residue = remaining % base
    digits.push(HEX_DIGITS[residue])
    remaining = Math.floor(remaining / base)
  }
  let result = ''
  for (let index = digits.length - 1; index >= 0; index -= 1) result += digits[index]
  return result
}

function pad(value: string, length: number) {
  let result = value
  while (result.length < length) result = `0${result}`
  return result
}

function bitwise(left: string, right: string, operation: 'AND' | 'OR' | 'XOR') {
  let result = ''
  for (let index = 0; index < left.length; index += 1) {
    const a = left[index] === '1'
    const b = right[index] === '1'
    const bit = operation === 'AND' ? a && b : operation === 'OR' ? a || b : a !== b
    result += bit ? '1' : '0'
  }
  return result
}

export default function Page() {
  const [input, setInput] = useState('45')
  const [base, setBase] = useState<Base>(10)
  const [wordSize, setWordSize] = useState<WordSize>(8)
  const [aluLeft, setAluLeft] = useState('1010')
  const [aluRight, setAluRight] = useState('1100')
  const [operation, setOperation] = useState<'AND' | 'OR' | 'XOR'>('AND')
  const [submitted, setSubmitted] = useState(0)

  const conversion = useMemo(() => {
    const clean = input.trim()
    if (!clean) return { value: null, error: 'Ingresa un valor para comenzar.' }
    if (!/^[0-9a-fA-F]+$/.test(clean)) return { value: null, error: 'Solo se permiten dígitos y letras hexadecimales.' }
    const value = fromAnyBase(clean, base)
    if (value === null) return { value: null, error: `El valor no es válido en base ${base}.` }
    const max = Math.pow(2, wordSize) - 1
    if (value > max) return { value: null, error: `Overflow / Desbordamiento de Registro. Máximo para ${wordSize} bits: ${max}.` }
    return { value, error: null }
  }, [input, base, wordSize, submitted])

  const registers = conversion.value === null ? null : {
    binary: pad(toBase10(conversion.value, 2), wordSize),
    octal: toBase10(conversion.value, 8),
    decimal: toBase10(conversion.value, 10),
    hexadecimal: toBase10(conversion.value, 16),
  }

  const aluWidth = Math.max(aluLeft.length, aluRight.length)
  const left = pad(aluLeft.replace(/[^01]/g, ''), aluWidth)
  const right = pad(aluRight.replace(/[^01]/g, ''), aluWidth)
  const aluResult = bitwise(left, right, operation)

  function reset() {
    setInput('45'); setBase(10); setWordSize(8); setSubmitted((value) => value + 1)
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Binary /></div>
            <div><p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">CUL · Electrónica Digital</p><h1 className="font-mono text-lg font-bold tracking-tight">NÚCLEO<span className="text-primary">/</span>CONVERTER</h1></div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-border px-3 py-1.5 font-mono text-xs text-muted-foreground sm:flex"><span className="size-2 rounded-full bg-primary" /> MOTOR ACTIVO</div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-12">
        <section className="mb-10 max-w-3xl"><p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-primary">Arquitectura digital · laboratorio 01</p><h2 className="text-balance text-4xl font-bold tracking-tight md:text-6xl">Convierte. <span className="text-primary">Comprueba.</span> Comprende.</h2><p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground">Motor manual de conversión multibase y simulación de una ALU. Sin atajos nativos: cada resultado nace de divisiones sucesivas y multiplicación posicional.</p></section>

        <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
          <section className="rounded-xl border border-border bg-card p-5 shadow-sm lg:p-6"><div className="mb-6 flex items-center justify-between"><div><p className="font-mono text-xs text-muted-foreground">01 / ENTRADA</p><h3 className="mt-1 text-xl font-bold">Configura el registro</h3></div><Cpu className="text-primary" /></div>
            <div className="flex flex-col gap-5"><label className="flex flex-col gap-2"><span className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">Número a procesar</span><input value={input} onChange={(event) => setInput(event.target.value)} className="h-14 rounded-lg border border-input bg-background px-4 font-mono text-2xl tracking-widest outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/30" aria-label="Número a procesar" /></label>
              <label className="flex flex-col gap-2"><span className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">Base de origen</span><select value={base} onChange={(event) => setBase(Number(event.target.value) as Base)} className="h-11 rounded-lg border border-input bg-background px-3 font-mono text-sm outline-none focus:border-primary" aria-label="Base de origen">{baseOptions.map((option) => <option key={option.value} value={option.value}>Base {option.value} · {option.label}</option>)}</select></label>
              <label className="flex flex-col gap-2"><span className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tamaño de palabra</span><select value={wordSize} onChange={(event) => setWordSize(Number(event.target.value) as WordSize)} className="h-11 rounded-lg border border-input bg-background px-3 font-mono text-sm outline-none focus:border-primary" aria-label="Tamaño de palabra">{[8, 16, 32, 64].map((size) => <option key={size} value={size}>{size} bits · {size === 8 ? 'Byte' : size === 16 ? 'Word' : size === 32 ? 'DWord' : 'QWord'}</option>)}</select></label>
              <div className="flex gap-3 pt-1"><Button onClick={() => setSubmitted((value) => value + 1)} className="flex-1 font-mono"><Zap data-icon="inline-start" /> EJECUTAR</Button><Button onClick={reset} variant="outline" size="icon" aria-label="Restablecer"><RotateCcw /></Button></div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-5 shadow-sm lg:p-6"><div className="mb-6 flex items-center justify-between"><div><p className="font-mono text-xs text-muted-foreground">02 / PANEL DE REGISTROS</p><h3 className="mt-1 text-xl font-bold">Salida multibase</h3></div><span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-xs text-primary">{wordSize} BIT REGISTER</span></div>
            {conversion.error ? <div className="flex min-h-64 items-center justify-center rounded-lg border border-destructive/40 bg-destructive/10 p-6 text-center text-sm text-destructive"><AlertTriangle className="mr-2 inline" />{conversion.error}</div> : <div className="grid gap-3 sm:grid-cols-2">{registers && Object.entries(registers).map(([key, value]) => <div key={key} className={`rounded-lg border p-4 ${key === 'binary' ? 'border-primary/60 bg-primary/5 sm:col-span-2' : 'border-border bg-background'}`}><div className="mb-3 flex items-center justify-between"><span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{key === 'binary' ? 'Base 2 · Registro binario' : key === 'octal' ? 'Base 8 · Octal' : key === 'decimal' ? 'Base 10 · Decimal' : 'Base 16 · Hexadecimal'}</span><Check className="size-4 text-primary" /></div><output className={`block break-all font-mono font-bold tracking-[0.18em] ${key === 'binary' ? 'text-xl text-primary md:text-3xl' : 'text-xl'}`}>{value}</output></div>)}</div>}
          </section>
        </div>

        <section className="mt-6 rounded-xl border border-border bg-card p-5 shadow-sm lg:p-6"><div className="mb-6 flex items-center gap-3"><div className="flex size-9 items-center justify-center rounded-md bg-secondary"><GitBranch className="size-4 text-primary" /></div><div><p className="font-mono text-xs text-muted-foreground">03 / CAPA LÓGICA</p><h3 className="text-xl font-bold">ALU · Operaciones bit a bit</h3></div></div><div className="grid gap-5 lg:grid-cols-[1fr_auto_1fr_auto] lg:items-end"><label className="flex flex-col gap-2"><span className="font-mono text-xs uppercase text-muted-foreground">Operando A</span><input value={aluLeft} onChange={(event) => setAluLeft(event.target.value.replace(/[^01]/g, ''))} className="h-12 rounded-lg border border-input bg-background px-3 font-mono text-lg tracking-widest" /></label><select value={operation} onChange={(event) => setOperation(event.target.value as 'AND' | 'OR' | 'XOR')} className="h-12 rounded-lg border border-primary bg-primary/10 px-3 font-mono font-bold text-primary" aria-label="Operación lógica"><option>AND</option><option>OR</option><option>XOR</option></select><label className="flex flex-col gap-2"><span className="font-mono text-xs uppercase text-muted-foreground">Operando B</span><input value={aluRight} onChange={(event) => setAluRight(event.target.value.replace(/[^01]/g, ''))} className="h-12 rounded-lg border border-input bg-background px-3 font-mono text-lg tracking-widest" /></label><div className="rounded-lg border border-primary/60 bg-primary/5 p-3"><span className="block font-mono text-xs uppercase text-muted-foreground">Resultado</span><output className="font-mono text-2xl font-bold tracking-widest text-primary">{aluResult}</output></div></div></section>
        <footer className="mt-8 flex flex-col gap-2 border-t border-border pt-5 font-mono text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"><span>ALGORITMOS MANUALES · DIVISIÓN SUCESIVA · TEOREMA FUNDAMENTAL</span><span>v1.0.0 / CUL</span></footer>
      </div>
    </main>
  )
}
