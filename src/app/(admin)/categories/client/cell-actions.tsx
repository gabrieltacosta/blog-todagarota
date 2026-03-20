"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Copy, Edit, Loader2, Trash } from "lucide-react";
import { useState } from "react";
import { CategoryProps, useCategories } from "@/hooks/use-categories";
import { removeCategory } from "@/actions/categories";

const CellActions = ({ id, name }: CategoryProps) => {
  const { setCategory, setOpen } = useCategories();
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const onCopy = () => {
    navigator.clipboard.writeText(id);
    toast.success(`Categoria ${name} copiado`);
  };

  const onRemoveCategry = async () => {
    try {
      setIsLoading(true);
      await removeCategory(id);
      toast.success("Categoria excluída com sucesso");
    } catch (error) {
      throw new Error(`Something went wrong ${error}`);
    } finally {
      setIsLoading(false);
      setIsDeleteModalOpen(false);
    }
  };

  return (
    <>
      <div className="flex justify-end gap-6">
        <div className="cursor-pointer" title="Copiar" onClick={onCopy}>
          <Copy />
        </div>
        <div
          className="cursor-pointer"
          title="Editar"
          onClick={() => {
            setOpen(true);
            setCategory({ id, name });
          }}
        >
          <Edit />
        </div>
        <div
          className="cursor-pointer"
          title="Deletar"
          onClick={() => setIsDeleteModalOpen(true)}
        >
          <Trash className="text-red-500" />
        </div>
      </div>
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent
          className="sm:max-w-[425px] flex flex-col gap-6"
          aria-describedby="category"
          aria-description="delete category"
        >
          <DialogHeader className="gap-6">
            <DialogTitle>Excluir Categoria</DialogTitle>

            <DialogDescription className="flex flex-col">
              <span className="text-md">
                Tem certeza que deseja excluir a categoria {name}?{" "}
              </span>
              <span>Está ação não pode ser desfeita</span>
            </DialogDescription>
          </DialogHeader>
          <Button
            variant={"destructive"}
            onClick={onRemoveCategry}
            className="max-w-40 self-end"
            disabled={isLoading}
          >
            {isLoading ? (<Loader2 size={16} className="animate-spin" />): "Excluir"}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CellActions;
