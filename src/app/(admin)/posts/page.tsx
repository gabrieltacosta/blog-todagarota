import PostForm from "@/components/post-form";

const postsPage = () => {
  return (
    <div className="flex flex-col p-8">
      <PostForm
        id=""
        title=""
        content=""
        imageUrl= ""
        categoryId=""
        tags={[]}
        status=""
        categories={[]}
        slug=""
      />
    </div>
  );
};

export default postsPage;
