import fs from 'fs'
import path from 'path'
import { PoolData } from './types'

const DATA_PATH = path.join(process.cwd(), 'data', 'pool.json')

export function readPool(): PoolData {
  const raw = fs.readFileSync(DATA_PATH, 'utf-8')
  return JSON.parse(raw)
}

export function writePool(data: PoolData): void {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8')
}
