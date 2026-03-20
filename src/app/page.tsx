import SignOutButton from "@/components/sig-out-button";

export default async function Home() {
  return (
    <div className=" container mx-auto flex flex-col gap-8 p-6">
      <h1>Hello World!</h1>
      <SignOutButton />
    </div>
  );
}
