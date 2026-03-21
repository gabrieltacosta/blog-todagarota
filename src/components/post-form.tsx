"use client";

import z, { object } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "./ui/input";
import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import dynamic from "next/dynamic";
import { Button } from "./ui/button";
import { convertImageToBase64, generateSlug } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { toast } from "sonner";
import RichTextEditor from "./toolbars/editor";
import { createPost } from "@/actions/posts";

const CreatableSelect = dynamic(() => import("react-select/creatable"), {
  ssr: false,
});

const formSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(3, "Título é obrigatório"),
  content: z.string().min(50, "Conteúdo é obrigatório"),
  imageUrl: z
    .string()
    .min(1, "Imagem é obrigatório")
    .refine((val) => val.length < 10000000, "Imagem muito grande (máx 10MB)"),
  categoryId: z.string().optional(),
  tags: z
    .array(object({ label: z.string(), value: z.string() }))
    .min(1, "Tag é obrigatório"),
  status: z.enum(["published", "draft"]),
  categories: z.array(object({ id: z.string(), name: z.string() })).optional(),
  slug: z.string("Slug é obrigatório"),
});

export type PostFormValues = z.infer<typeof formSchema>;

const PostForm = ({
  id,
  title,
  content,
  imageUrl,
  categoryId,
  tags,
  categories,
  slug,
}: PostFormValues) => {
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImage(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      // Apenas atualiza se o preview for diferente ou se necessário
      const base64 = reader.result as string;
      setImagePreview(base64);
      form.setValue("imageUrl", base64, { shouldValidate: true });
    };
    reader.readAsDataURL(file);
  };

  const form = useForm<PostFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id,
      title,
      content,
      imageUrl,
      categoryId,
      tags,
      status: "draft",
      categories,
      slug,
    },
    mode: "onBlur",
  });

  const onsubmit = async (data: PostFormValues) => {
    try {
      if (image) {
        data.imageUrl = await convertImageToBase64(image);
      }

      await createPost(data);
      toast.success("Post criado com sucesso!");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onsubmit)}
        className="grid grid-cols-2 gap-6"
      >
        <div className="flex flex-col gap-6 py-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Título</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    onBlur={(e) => {
                      field.onBlur();
                      if (!form.getValues("slug")) {
                        form.setValue("slug", generateSlug(e.target.value), {
                          shouldValidate: true,
                          shouldDirty: true,
                        });
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Slug</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Imagem</FormLabel>
                <FormControl>
                  <div className="grid gap-2">
                    <div className="flex items-end gap-4">
                      {imagePreview && (
                        <div className="relative w-28 h-16 rounded-sm overflow-hidden">
                          <Image
                            src={imagePreview}
                            alt="Prévia da imagem"
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="flex items-center gap-2 w-full">
                        <Input
                          id="image"
                          type="file"
                          accept="image/*"
                          className="w-full"
                          name={field.name}
                          onBlur={field.onBlur}
                          ref={field.ref}
                          onChange={handleImageChange}
                        />
                        {imagePreview && (
                          <X
                            className="cursor-pointer"
                            onClick={() => {
                              setImage(null);
                              setImagePreview(null);
                            }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Conteúdo</FormLabel>
                <FormControl>
                  <RichTextEditor
                    content={field.value}
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="tags"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tags</FormLabel>
                <FormControl>
                  <CreatableSelect
                    isMulti
                    isClearable
                    {...field}
                    onCreateOption={(value) => {
                      const newOption = {
                        label: value,
                        value: value.toLocaleLowerCase(),
                      };
                      field.onChange([...field.value, newOption]);
                    }}
                    components={{ IndicatorsContainer: () => null }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex flex-col gap-6">
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle>Extra Settings</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoria</FormLabel>
                    <FormControl>
                      <Select
                        {...field}
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Categoria" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories?.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <FormControl>
                      <Select
                        {...field}
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Categoria" />
                        </SelectTrigger>
                        <SelectContent>
                          {["published", "draft"].map((status) => (
                            <SelectItem key={status} value={status}>
                              {status === "published"
                                ? "Publicado"
                                : "Rascunho"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        </div>
        <Button
          type="submit"
          className="max-w-40"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? "Criando..." : "Criar"}
        </Button>
      </form>
    </Form>
  );
};

export default PostForm;
