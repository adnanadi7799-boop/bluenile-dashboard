import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import type { User } from "@/types/user";

interface ResetSlotDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    user: User | null;
    onConfirm: (userId: string | number) => void;
    isLoading: boolean;
}

const formatMoney = (amount?: number) =>
    Number(amount || 0).toLocaleString("en-US");

export function ResetSlotDialog({
    open,
    onOpenChange,
    user,
    onConfirm,
    isLoading,
}: ResetSlotDialogProps) {
    if (!user) return null;

    const hasSlot = !!user.userSelectedPackage;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="text-amber-600">Reset Slot</DialogTitle>
                    <DialogDescription>
                        Clear the selected package for user <strong>{user.userId}</strong>?
                        They will be asked to choose a slot again before their next order.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4">
                    <div className="space-y-2 text-sm bg-gray-50 dark:bg-gray-900 p-3 rounded-md border border-amber-100">
                        <p>
                            <strong>Phone:</strong> {user.phoneNumber}
                        </p>
                        <p>
                            <strong>Current round:</strong>{" "}
                            {user.orderRound?.round || "N/A"}
                        </p>
                        <p>
                            <strong>Current slot:</strong>{" "}
                            {hasSlot ? `৳${formatMoney(user.userSelectedPackage)}` : "Not selected"}
                        </p>
                        <p>
                            <strong>Balance:</strong> ৳{formatMoney(user.userBalance)}
                        </p>
                    </div>

                    {!hasSlot && (
                        <p className="mt-3 text-xs text-muted-foreground">
                            This user has no slot selected — resetting will have no effect.
                        </p>
                    )}
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isLoading}
                        className="cursor-pointer"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        onClick={() => onConfirm(user.userId)}
                        disabled={isLoading}
                        className="cursor-pointer bg-amber-600 hover:bg-amber-700 text-white"
                    >
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Reset Slot
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
