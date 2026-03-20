"use client";

import { DataTable } from "@/components/data-table";
import { columns } from "./columns";
import { Category } from "@/generated/prisma/client";
import z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCategories } from "@/hooks/use-categories";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { toast } from "sonner";
import { createCategory, updateCategory } from "@/actions/categories";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

const formSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
});

type FormValues = z.infer<typeof formSchema>;

const CategoriesClient = ({ categories }: { categories: Category[] }) => {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    },
    mode: "onBlur",
  });

  const { open, setOpen, category, setCategory } = useCategories();

  useEffect(() => {
    if (category) {
      form.setValue("name", category.name);
    }
  }, [category]);

  const onSubmit = async (data: FormValues) => {
    try {
      if (category?.id) {
        await updateCategory({ id: category.id, name: data.name });
        toast.success("Categoria editada com sucesso");
      } else {
        await createCategory(data.name);
        toast.success("Nova categoria criada com sucesso");
      }

      form.reset();
      setCategory({ id: "", name: "" });
      setOpen(false);
    } catch (error: any) {
      toast.error(error?.message ?? "Something went wrong");
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} id="category-form">
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {category ? "Editar Categoria" : "Criar Categoria"}
                </DialogTitle>
              </DialogHeader>
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                form="category-form"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <>{category ? "Salvar" : "Criar"}</>
                )}
              </Button>
            </DialogContent>
          </form>
        </Form>
      </Dialog>

      <div className="flex flex-col p-8">
        <div className="flex w-full justify-between">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Categorias</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <Button onClick={() => setOpen(true)}>Criar nova categoria</Button>
        </div>
        <div className="p-8 flex flex-col">
          <DataTable data={categories} columns={columns} />
        </div>
      </div>
    </>
  );
};

export default CategoriesClient;
