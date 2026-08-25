import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/angular';
import { CalcButton } from './Calculator';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  styleUrls: ['home.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent],
})
export class HomePage {
  display: string = '0';
  private operand: string = '';
  private operator: string = '';
  private isNewNumber: boolean = true;
  private hasParenthesis: boolean = false;
  private memory: number | null = null; // Para almacenar resultados intermedios

  constructor() {}

  buttons: CalcButton[] = [
    { label: 'Sen', value: 'sin', type: 'action' },
    { label: 'Cos', value: 'cos', type: 'action' },
    { label: 'Tan', value: 'tan', type: 'action' },
    { label: '^', value: '^', type: 'action' },

    { label: 'C', value: 'C', type: 'action' },
    { label: '()', value: '()', type: 'action' },
    { label: '%', value: '%', type: 'action' },
    { label: '÷', value: '/', type: 'operator' },

    { label: '7', value: '7', type: 'number' },
    { label: '8', value: '8', type: 'number' },
    { label: '9', value: '9', type: 'number' },
    { label: '×', value: '*', type: 'operator' },

    { label: '4', value: '4', type: 'number' },
    { label: '5', value: '5', type: 'number' },
    { label: '6', value: '6', type: 'number' },
    { label: '-', value: '-', type: 'operator' },

    { label: '1', value: '1', type: 'number' },
    { label: '2', value: '2', type: 'number' },
    { label: '3', value: '3', type: 'number' },
    { label: '+', value: '+', type: 'operator' },
    
    { label: '±', value: '±', type: 'action' },
    { label: '0', value: '0', type: 'number' },
    { label: '.', value: '.', type: 'number' },
    { label: '=', value: '=', type: 'action' },
  ];

  onPress(btn: CalcButton) {
    if (btn.type === 'number') {
      this.handleNumber(btn.value as string);
    } else if (btn.type === 'operator') {
      this.handleOperator(btn.value as string);
    } else if (btn.type === 'action') {
      this.handleAction(btn.value as string);
    }
  }

  private handleNumber(value: string) {
    if (value === '.') {
      // Evitar múltiples puntos decimales
      if (this.display.includes('.')) return;
      if (this.isNewNumber) {
        this.display = '0.';
        this.isNewNumber = false;
        return;
      }
      this.display += '.';
      return;
    }

    if (this.isNewNumber) {
      this.display = value;
      this.isNewNumber = false;
    } else {
      this.display = this.display === '0' ? value : this.display + value;
    }
  }

  private handleOperator(value: string) {
    // Si hay una operación pendiente, calcular primero
    if (this.operator && !this.isNewNumber) {
      this.calculate();
    }
    this.operand = this.display;
    this.operator = value;
    this.isNewNumber = true;
  }

  private handleAction(value: string) {
    switch (value) {
      case 'C':
        this.display = '0';
        this.operand = '';
        this.operator = '';
        this.isNewNumber = true;
        break;

      case '=':
        this.calculateWithExponent();
        break;

      case '%':
        this.calculatePercentage();
        break;

      case '±':
        this.toggleSign();
        break;

      case '()':
        this.toggleParenthesis();
        break;

      case 'sin':
        this.calculateTrigonometric('sin');
        break;

      case 'cos':
        this.calculateTrigonometric('cos');
        break;

      case 'tan':
        this.calculateTrigonometric('tan');
        break;

      case '^':
        this.handleExponent();
        break;

      default:
        break;
    }
  }
  private calculate() {
    if (!this.operator || !this.operand) return;

    const a = parseFloat(this.operand);
    const b = parseFloat(this.display);
    let result = 0;

    switch (this.operator) {
      case '+':
        result = a + b;
        break;
      case '-':
        result = a - b;
        break;
      case '*':
        result = a * b;
        break;
      case '/':
        if (b === 0) {
          this.display = 'Error';
          this.operator = '';
          this.operand = '';
          return;
        }
        result = a / b;
        break;
      default:
        return;
    }

    // Redondear para evitar errores de precisión
    result = parseFloat(result.toFixed(10));

    this.display = result.toString();
    this.operand = '';
    this.operator = '';
    this.isNewNumber = true;
  }

  private calculatePercentage() {
    const value = parseFloat(this.display);
    if (isNaN(value)) return;
    this.display = (value / 100).toString();
    this.isNewNumber = true;
  }

  private toggleSign() {
    if (this.display === '0') return;
    if (this.display.startsWith('-')) {
      this.display = this.display.substring(1);
    } else {
      this.display = '-' + this.display;
    }
    this.isNewNumber = true;
  }

  private toggleParenthesis() {
    // Implementación básica - puedes mejorarla
    this.hasParenthesis = !this.hasParenthesis;
    if (this.hasParenthesis) {
      this.display = '(' + this.display;
    } else {
      this.display = this.display + ')';
    }
  }
  private calculateTrigonometric(func: string) {
    const value = parseFloat(this.display);
    if (isNaN(value)) return;

    // Convertir a radianes (asumiendo que el usuario ingresa grados)
    const radians = (value * Math.PI) / 180;
    let result = 0;

    switch (func) {
      case 'sin':
        result = Math.sin(radians);
        break;
      case 'cos':
        result = Math.cos(radians);
        break;
      case 'tan':
        result = Math.tan(radians);
        break;
    }

    // Redondear para evitar errores de precisión
    result = parseFloat(result.toFixed(10));
    this.display = result.toString();
    this.isNewNumber = true;
    this.memory = result;
  }

  private handleExponent() {
    // Guardar el número actual como base
    this.memory = parseFloat(this.display);
    this.operator = '^';
    this.isNewNumber = true;
    this.display = '0';
  }

  // Método adicional para calcular potencias cuando se presiona =
  private calculateExponent() {
    if (this.memory === null) return;
    const base = this.memory;
    const exponent = parseFloat(this.display);
    if (isNaN(exponent)) return;

    const result = Math.pow(base, exponent);
    this.display = result.toString();
    this.memory = null;
    this.operator = '';
    this.isNewNumber = true;
  }

  // Sobrescribir el método calculate para manejar el operador ^
  private calculateWithExponent() {
    if (this.operator === '^') {
      this.calculateExponent();
      return;
    }
    this.calculate();
  }
}
