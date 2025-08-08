import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import SavingsTracker from "./SavingsTracker";

ddescribe("SavingsTracker", () => {
  const mockOnSave = jest.fn();
  const mockOnRemove = jest.fn();
  const mockOnShowHistory = jest.fn();
  const mockOnAddItem = jest.fn();
  const mockOnResetSavings = jest.fn();
  const mockOnSetGoal = jest.fn();
  const mockOnAddCustomCountdown = jest.fn();
  const mockOnOpenCalculator = jest.fn();

  const defaultProps = {
    totalCostNgn: 100000,
    totalCostUsd: 100,
    savedAmount: 50000,
    onSave: mockOnSave,
    onRemove: mockOnRemove,
    onShowHistory: mockOnShowHistory,
    onAddItem: mockOnAddItem,
    onResetSavings: mockOnResetSavings,
    onSetGoal: mockOnSetGoal,
    onAddCustomCountdown: mockOnAddCustomCountdown,
    onOpenCalculator: mockOnOpenCalculator,
  };

  it("renders without crashing", () => {
    render(<SavingsTracker {...defaultProps} />);
    expect(screen.getByText("Goal")).toBeInTheDocument();
    expect(screen.getByText("Saved")).toBeInTheDocument();
    expect(screen.getByText("Remaining")).toBeInTheDocument();
  });

  it("renders with default props when none are provided", () => {
    render(<SavingsTracker />);
    expect(screen.getByText("₦0")).toBeInTheDocument();
    expect(screen.getByText("$0")).toBeInTheDocument();
  });

  it("calls onSave when the add savings form is submitted", () => {
    render(<SavingsTracker {...defaultProps} />);
    fireEvent.change(screen.getByLabelText("Amount saved"), {
      target: { value: "10000" },
    });
    fireEvent.click(screen.getByText("Add Savings"));
    expect(mockOnSave).toHaveBeenCalledWith(10000, "NGN", 10000);
  });

  it("calls onRemove when the remove savings form is submitted", () => {
    render(<SavingsTracker {...defaultProps} />);
    fireEvent.change(screen.getByLabelText("Amount to remove"), {
      target: { value: "5000" },
    });
    fireEvent.click(screen.getByText("Remove Savings"));
    expect(mockOnRemove).toHaveBeenCalledWith(5000, "NGN", 5000);
  });
});
