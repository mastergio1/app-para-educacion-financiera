import { organiza } from "./organiza.ts";
import { ahorra } from "./ahorra.ts";
import { aprende } from "./aprende.ts";
import { practica } from "./practica.ts";
export const courses = [...organiza, ...ahorra, ...aprende, ...practica];
