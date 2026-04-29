class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement, historyListElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.historyListElement = historyListElement;
        this.history = JSON.parse(localStorage.getItem('calculatorHistory')) || [];
        this.clear();
        this.updateHistoryUI();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    delete() {
        if (this.currentOperand === '0' || this.currentOperand.length === 1 || (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
            this.currentOperand = '0';
            return;
        }
        if (this.shouldResetScreen) return;
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
    }

    appendNumber(number) {
        if (this.shouldResetScreen) {
            this.currentOperand = number.toString();
            this.shouldResetScreen = false;
            return;
        }
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === 'Error') return;
        if (operation === 'percentage') {
            this.calculatePercentage();
            return;
        }
        
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.shouldResetScreen = true;
    }

    calculatePercentage() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        this.currentOperand = (current / 100).toString();
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;

        let operatorSymbol = '';
        switch (this.operation) {
            case 'add':
                computation = prev + current;
                operatorSymbol = '+';
                break;
            case 'subtract':
                computation = prev - current;
                operatorSymbol = '−';
                break;
            case 'multiply':
                computation = prev * current;
                operatorSymbol = '×';
                break;
            case 'divide':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.previousOperand = '';
                    this.operation = undefined;
                    return;
                }
                computation = prev / current;
                operatorSymbol = '÷';
                break;
            default:
                return;
        }

        // Handle floating point precision issues
        computation = Math.round(computation * 100000000) / 100000000;

        this.addToHistory(`${this.formatDisplayNumber(prev.toString())} ${operatorSymbol} ${this.formatDisplayNumber(current.toString())}`, computation.toString());
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }
    
    addToHistory(equation, result) {
        this.history.unshift({ equation, result });
        if (this.history.length > 20) {
            this.history.pop(); // Keep only last 20 items
        }
        this.saveHistory();
        this.updateHistoryUI();
    }
    
    saveHistory() {
        localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
    }
    
    clearHistory() {
        this.history = [];
        this.saveHistory();
        this.updateHistoryUI();
    }
    
    updateHistoryUI() {
        if (this.history.length === 0) {
            this.historyListElement.innerHTML = '<div class="empty-history">No history yet</div>';
            return;
        }
        
        this.historyListElement.innerHTML = '';
        this.history.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.classList.add('history-item');
            
            const equationDiv = document.createElement('div');
            equationDiv.classList.add('history-equation');
            equationDiv.innerText = item.equation + ' =';
            
            const resultDiv = document.createElement('div');
            resultDiv.classList.add('history-result');
            resultDiv.innerText = this.formatDisplayNumber(item.result);
            
            historyItem.appendChild(equationDiv);
            historyItem.appendChild(resultDiv);
            
            // Allow clicking history to reuse result
            historyItem.addEventListener('click', () => {
                this.currentOperand = item.result;
                this.shouldResetScreen = true;
                this.updateDisplay();
            });
            
            this.historyListElement.appendChild(historyItem);
        });
    }

    getDisplayNumber(number) {
        if (number === 'Error') return 'Error';
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', {
                maximumFractionDigits: 0
            });
        }
        
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }
    
    formatDisplayNumber(numberStr) {
        return this.getDisplayNumber(numberStr);
    }

    updateDisplay() {
        this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        
        if (this.operation != null) {
            let operatorSymbol = '';
            switch(this.operation) {
                case 'add': operatorSymbol = '+'; break;
                case 'subtract': operatorSymbol = '−'; break;
                case 'multiply': operatorSymbol = '×'; break;
                case 'divide': operatorSymbol = '÷'; break;
            }
            this.previousOperandTextElement.innerText = `${this.getDisplayNumber(this.previousOperand)} ${operatorSymbol}`;
        } else {
            this.previousOperandTextElement.innerText = '';
        }
    }
}

// Elements
const previousOperandTextElement = document.getElementById('previous-operand');
const currentOperandTextElement = document.getElementById('current-operand');
const historyListElement = document.getElementById('history-list');
const numberButtons = document.querySelectorAll('.number');
const operationButtons = document.querySelectorAll('.operator');
const equalsButton = document.getElementById('equals');
const deleteButton = document.getElementById('delete');
const clearButton = document.getElementById('clear');
const clearHistoryButton = document.getElementById('clear-history');

// Initialize Calculator
const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement, historyListElement);

// Event Listeners for UI Buttons
numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        let val = button.innerText;
        calculator.appendNumber(val);
        calculator.updateDisplay();
    });
});

operationButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.dataset.action);
        calculator.updateDisplay();
    });
});

equalsButton.addEventListener('click', button => {
    calculator.compute();
    calculator.updateDisplay();
});

clearButton.addEventListener('click', button => {
    calculator.clear();
    calculator.updateDisplay();
});

deleteButton.addEventListener('click', button => {
    calculator.delete();
    calculator.updateDisplay();
});

clearHistoryButton.addEventListener('click', () => {
    calculator.clearHistory();
});

// Keyboard Support
document.addEventListener('keydown', e => {
    // Prevent default actions for keys we are handling, mainly to avoid scrolling when hitting space or enter
    if (e.key === 'Enter') e.preventDefault();
    
    if (e.key >= '0' && e.key <= '9' || e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
        simulateButtonPress(e.key);
    }
    
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        let action;
        if (e.key === '+') action = 'add';
        if (e.key === '-') action = 'subtract';
        if (e.key === '*') action = 'multiply';
        if (e.key === '/') action = 'divide';
        
        calculator.chooseOperation(action);
        calculator.updateDisplay();
        simulateButtonPress(e.key, true);
    }
    
    if (e.key === 'Enter' || e.key === '=') {
        calculator.compute();
        calculator.updateDisplay();
        simulateButtonPress('=');
    }
    
    if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
        simulateButtonPress('DEL');
    }
    
    if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
        simulateButtonPress('C');
    }
    
    if (e.key === '%') {
        calculator.chooseOperation('percentage');
        calculator.updateDisplay();
        simulateButtonPress('%');
    }
});

// Visual feedback for keyboard presses
function simulateButtonPress(key, isOperator = false) {
    let btnToPress;
    
    if (isOperator) {
        let action;
        if (key === '+') action = 'add';
        if (key === '-') action = 'subtract';
        if (key === '*') action = 'multiply';
        if (key === '/') action = 'divide';
        btnToPress = document.querySelector(`.operator[data-action="${action}"]`);
    } else if (key === '=') {
        btnToPress = document.getElementById('equals');
    } else if (key === 'DEL') {
        btnToPress = document.getElementById('delete');
    } else if (key === 'C') {
        btnToPress = document.getElementById('clear');
    } else if (key === '%') {
        btnToPress = document.querySelector('.operator[data-action="percentage"]');
    } else {
        // Find number button
        const buttons = document.querySelectorAll('.number');
        buttons.forEach(btn => {
            if (btn.innerText === key) {
                btnToPress = btn;
            }
        });
    }

    if (btnToPress) {
        // We add a tiny scale effect purely via JS for keyboard mapping if we want,
        btnToPress.style.transform = 'translateY(1px)';
        btnToPress.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
        
        setTimeout(() => {
            btnToPress.style.transform = '';
            btnToPress.style.boxShadow = '';
        }, 100);
    }
}

// Theme Toggle Logic
const themeToggleBtn = document.getElementById('theme-toggle');

// Check for saved theme preference or use dark mode as default
const currentTheme = localStorage.getItem('calculatorTheme') || 'dark';
if (currentTheme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
}

themeToggleBtn.addEventListener('click', () => {
    let theme = document.documentElement.getAttribute('data-theme');
    if (theme === 'light') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('calculatorTheme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('calculatorTheme', 'light');
    }
});
