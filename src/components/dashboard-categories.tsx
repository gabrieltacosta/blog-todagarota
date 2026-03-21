"use client";

import { Category, User } from "@/generated/prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

interface CategoryProps {
  categories: (Category & { user: User })[];
}

export default function DashboardCategories({ categories }: CategoryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Latest categories</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {categories.map((category) => (
          <div
            key={category.id}
            className="p-4 rounded-lg gap-6 shadow-sm flex items-center"
          >
            <p className="font-medium">{category.name} </p>
            <div className="flex items-center gap-1">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={category.user?.image as string} />
                  <AvatarFallback>{category.user?.name?.split(" ")
                          .map((n) => n[0])
                          .join("")}</AvatarFallback>
                </Avatar>
              <p className="font-medium">{category.user?.name} </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
