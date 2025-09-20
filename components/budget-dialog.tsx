"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Target } from "lucide-react"

interface Budget {
  category: string
  amount: number
  period: "monthly" | "weekly"
}

interface BudgetDialogProps {
  isOpen: boolean
  onClose: () => void
  onAddBudget: (budget: Budget) => void
  categories: string[]
  existingBudgets: Budget[]
}

export function BudgetDialog({ isOpen, onClose, onAddBudget, categories, existingBudgets }: BudgetDialogProps) {
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("")
  const [period, setPeriod] = useState<"monthly" | "weekly">("monthly")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!amount || !category) {
      return
    }

    onAddBudget({
      category,
      amount: Number.parseFloat(amount),
      period,
    })

    // Reset form
    setAmount("")
    setCategory("")
    setPeriod("monthly")
  }

  const removeBudget = (budgetToRemove: Budget) => {
    // This would need to be implemented in the parent component
    // For now, we'll just show existing budgets
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Budget Management
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Add New Budget Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Add New Budget</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="budget-category">Category</Label>
                  <Select value={category} onValueChange={setCategory} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budget-amount">Budget Amount ($)</Label>
                  <Input
                    id="budget-amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Budget Period</Label>
                  <RadioGroup value={period} onValueChange={(value) => setPeriod(value as "monthly" | "weekly")}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="monthly" id="monthly" />
                      <Label htmlFor="monthly">Monthly</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="weekly" id="weekly" />
                      <Label htmlFor="weekly">Weekly</Label>
                    </div>
                  </RadioGroup>
                </div>

                <Button type="submit" className="w-full">
                  Add Budget
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Existing Budgets */}
          {existingBudgets.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Current Budgets</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {existingBudgets.map((budget, index) => (
                    <div
                      key={`${budget.category}-${budget.period}-${index}`}
                      className="flex items-center justify-between p-3 rounded-lg border bg-card"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <Target className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{budget.category}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {budget.period}
                            </Badge>
                            <span className="text-sm text-muted-foreground">${budget.amount.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex justify-end pt-4">
          <Button variant="outline" onClick={onClose} className="bg-transparent">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
