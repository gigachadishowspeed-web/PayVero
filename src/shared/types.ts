export type TransactionType = "in" | "out";

export type Transaction = {
  id: number;
  type: TransactionType;
  amountCents: number;
  category: string;
  date: string;
  note: string;
};

export type CreateTransactionInput = {
  type: TransactionType;
  amountCents: number;
  category: string;
  date: string;
  note: string;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type AuthResponse = {
  user: AuthUser;
};

export type TransactionsResponse = {
  transactions: Transaction[];
};
