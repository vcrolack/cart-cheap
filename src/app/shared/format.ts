import { Pipe, PipeTransform } from '@angular/core';

const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
const integer = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 3 });

/** $12.990 */
export const formatClp = (n: number): string => clp.format(n);
/** 12.990 */
export const formatInteger = (n: number): string => integer.format(n);
/** 1,5 */
export const formatDecimal = (n: number): string => decimal.format(n);

@Pipe({ name: 'clp' })
export class ClpPipe implements PipeTransform {
  transform(value: number): string {
    return formatClp(value);
  }
}
