import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FirebaseService, Transaction } from '../firebase.service';





@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
,
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],

})
export class HomeComponent implements OnInit {
  userId: string = 'test_user';
  transactions: Transaction[] = [];
  description: string = '';
  amount: number = 0;
  category: string = 'Prihodi';
  categories: string[] = ['Prihodi', 'Rashodi', 'Investicije'];

  constructor(private firebaseService: FirebaseService) {}

  ngOnInit(): void {
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.firebaseService.getTransactions(this.userId)
      .subscribe((res: { [key: string]: Transaction } | null) => {
        this.transactions = res
          ? Object.keys(res).map(key => ({ ...res[key], id: key }))
          : [];
      });
  }

  addTransaction(): void {
    if (!this.description || !this.amount || !this.category) return;

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      description: this.description,
      amount: this.amount,
      category: this.category,
      date: new Date().toISOString(),
    };

    this.firebaseService.addTransaction(this.userId, newTransaction)
      .subscribe(() => {
        this.description = '';
        this.amount = 0;
        this.category = 'Prihodi';
        this.loadTransactions();
      });
  }

  deleteTransaction(transactionId: string): void {
    this.firebaseService.deleteTransaction(this.userId, transactionId)
      .subscribe(() => {
        this.loadTransactions();
      });
  }

 getTotal(category: string): number {
  return this.transactions
    .filter((t: Transaction) => t.category === category)
    .reduce((sum: number, t: Transaction) => sum + t.amount, 0);
}
updateTransaction(transaction: Transaction) {
  if (transaction.amount <= 0) {
    alert('Iznos mora biti veći od 0');
    return;
  }

  this.firebaseService.updateTransaction(this.userId, transaction.id, transaction.amount)
    .subscribe(() => {
      alert('Transakcija je ažurirana!');
      this.loadTransactions();
    });
}
}
