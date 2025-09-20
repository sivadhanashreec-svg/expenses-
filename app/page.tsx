"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { PlusCircle, TrendingDown, TrendingUp, IndianRupeeSign, Calendar, Tag, Target } from "lucide-react"
import { ExpenseChart } from "@/components/expense-chart"
import { AddExpenseDialog } from "@/components/add-expense-dialog"
import { BudgetDialog } from "@/components/budget-dialog"

interface Expense {
  id: string
  amount: number
  category: string
  description: string
  date: string
  type: "expense" | "income"
}

interface Budget {
  category: string
  amount: number
  period: "monthly" | "weekly"
}

const CATEGORIES = [
  "Food & Dining",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Bills & Utilities",
  "Healthcare",
  "Travel",
  "Education",
  "Other",
]

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([]) // Added budgets state
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isBudgetDialogOpen, setIsBudgetDialogOpen] = useState(false) // Added budget dialog state
  const [selectedCategory, setSelectedCategory] = useState<string>("all")

  // Load expenses from localStorage on mount
  useEffect(() => {
    const savedExpenses = localStorage.getItem("expenses")
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses))
    }

    const savedBudgets = localStorage.getItem("budgets")
    if (savedBudgets) {
      setBudgets(JSON.parse(savedBudgets))
    }
  }, [])

  // Save expenses to localStorage whenever expenses change
  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses))
  }, [expenses])

  useEffect(() => {
    localStorage.setItem("budgets", JSON.stringify(budgets))
  }, [budgets])

  const addExpense = (expense: Omit<Expense, "id">) => {
    const newExpense = {
      ...expense,
      id: Date.now().toString(),
    }
    setExpenses((prev) => [newExpense, ...prev])
  }

  const addBudget = (budget: Budget) => {
    setBudgets((prev) => {
      const existing = prev.find((b) => b.category === budget.category && b.period === budget.period)
      if (existing) {
        return prev.map((b) => (b.category === budget.category && b.period === budget.period ? budget : b))
      }
      return [...prev, budget]
    })
  }

  const filteredExpenses =
    selectedCategory === "all" ? expenses : expenses.filter((expense) => expense.category === selectedCategory)

  const totalExpenses = expenses.filter((e) => e.type === "expense").reduce((sum, expense) => sum + expense.amount, 0)

  const totalIncome = expenses.filter((e) => e.type === "income").reduce((sum, expense) => sum + expense.amount, 0)

  const balance = totalIncome - totalExpenses

  const thisMonthExpenses = expenses
    .filter((e) => {
      const expenseDate = new Date(e.date)
      const now = new Date()
      return (
        expenseDate.getMonth() === now.getMonth() &&
        expenseDate.getFullYear() === now.getFullYear() &&
        e.type === "expense"
      )
    })
    .reduce((sum, expense) => sum + expense.amount, 0)

  const getBudgetProgress = (category: string, period: "monthly" | "weekly") => {
    const budget = budgets.find((b) => b.category === category && b.period === period)
    if (!budget) return null

    const now = new Date()
    let periodExpenses = 0

    if (period === "monthly") {
      periodExpenses = expenses
        .filter((e) => {
          const expenseDate = new Date(e.date)
          return (
            expenseDate.getMonth() === now.getMonth() &&
            expenseDate.getFullYear() === now.getFullYear() &&
            e.type === "expense" &&
            e.category === category
          )
        })
        .reduce((sum, e) => sum + e.amount, 0)
    } else {
      // Weekly calculation
      const startOfWeek = new Date(now)
      startOfWeek.setDate(now.getDate() - now.getDay())
      startOfWeek.setHours(0, 0, 0, 0)

      periodExpenses = expenses
        .filter((e) => {
          const expenseDate = new Date(e.date)
          return expenseDate >= startOfWeek && expenseDate <= now && e.type === "expense" && e.category === category
        })
        .reduce((sum, e) => sum + e.amount, 0)
    }

    const percentage = (periodExpenses / budget.amount) * 100
    return {
      budget,
      spent: periodExpenses,
      percentage: Math.min(percentage, 100),
      isOverBudget: periodExpenses > budget.amount,
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto p-4 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Expense Tracker</h1>
            <p className="text-muted-foreground">Manage your daily expenses efficiently</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsBudgetDialogOpen(true)} className="bg-transparent">
              <Target className="w-4 h-4 mr-2" />
              Budgets
            </Button>
            <Button onClick={() => setIsAddDialogOpen(true)} className="bg-primary hover:bg-primary/90">
              <PlusCircle className="w-4 h-4 mr-2" />
              Add Expense
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Income</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">${totalIncome.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-500/10 to-red-600/5 border-red-500/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Expenses</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">${totalExpenses.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Balance</CardTitle>
              <DollarSign className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${balance >= 0 ? "text-green-500" : "text-red-500"}`}>
                ${balance.toFixed(2)}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">This Month</CardTitle>
              <Calendar className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-500">${thisMonthExpenses.toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>

        {budgets.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Budget Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {budgets.map((budget) => {
                  const progress = getBudgetProgress(budget.category, budget.period)
                  if (!progress) return null

                  return (
                    <div key={`${budget.category}-${budget.period}`} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{budget.category}</span>
                          <Badge variant="outline" className="text-xs">
                            {budget.period}
                          </Badge>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          ${progress.spent.toFixed(2)} / ${budget.amount.toFixed(2)}
                        </span>
                      </div>
                      <Progress
                        value={progress.percentage}
                        className={`h-2 ${progress.isOverBudget ? "bg-red-100" : ""}`}
                      />
                      <div className="flex justify-between text-xs">
                        <span className={progress.isOverBudget ? "text-red-500" : "text-muted-foreground"}>
                          {progress.percentage.toFixed(1)}% used
                        </span>
                        {progress.isOverBudget && <span className="text-red-500 font-medium">Over budget!</span>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Chart Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <ExpenseChart expenses={expenses} />

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="w-5 h-5" />
                Category Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {CATEGORIES.map((category) => {
                  const categoryExpenses = expenses
                    .filter((e) => e.category === category && e.type === "expense")
                    .reduce((sum, e) => sum + e.amount, 0)

                  if (categoryExpenses === 0) return null

                  const percentage = totalExpenses > 0 ? (categoryExpenses / totalExpenses) * 100 : 0

                  return (
                    <div key={category} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-primary" />
                        <span className="text-sm font-medium">{category}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">{percentage.toFixed(1)}%</span>
                        <span className="text-sm font-medium">${categoryExpenses.toFixed(2)}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Transactions</CardTitle>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredExpenses.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No transactions found</p>
                  <p className="text-sm">Start by adding your first expense or income</p>
                </div>
              ) : (
                filteredExpenses.slice(0, 10).map((expense) => (
                  <div
                    key={expense.id}
                    className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          expense.type === "expense" ? "bg-red-500/10 text-red-500" : "bg-green-500/10 text-green-500"
                        }`}
                      >
                        {expense.type === "expense" ? (
                          <TrendingDown className="w-5 h-5" />
                        ) : (
                          <TrendingUp className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{expense.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">
                            {expense.category}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(expense.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div
                      className={`text-lg font-semibold ${
                        expense.type === "expense" ? "text-red-500" : "text-green-500"
                      }`}
                    >
                      {expense.type === "expense" ? "-" : "+"}${expense.amount.toFixed(2)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <AddExpenseDialog
          isOpen={isAddDialogOpen}
          onClose={() => setIsAddDialogOpen(false)}
          onAddExpense={addExpense}
          categories={CATEGORIES}
        />

        <BudgetDialog
          isOpen={isBudgetDialogOpen}
          onClose={() => setIsBudgetDialogOpen(false)}
          onAddBudget={addBudget}
          categories={CATEGORIES}
          existingBudgets={budgets}
        />
      </div>
    </div>
  )
}
