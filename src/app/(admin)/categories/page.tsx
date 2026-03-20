import { getCategories } from "@/actions/categories";
import CategoriesClient from "./client/categories-client";

const categoriesPage = async () => {
  const data = await getCategories()
  return (
    <div>
      <CategoriesClient categories={data!} />
    </div>
  );
};

export default categoriesPage;
