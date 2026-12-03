export interface ReportStats {
    totalRevenue: number;
    totalExpenses: number;
    netCashFlowMargin: number;
    netCashFlow: number;
    sales: number;
}

export interface CashFlowData {
    month: string;
    income: number;
    expenses: number;
}