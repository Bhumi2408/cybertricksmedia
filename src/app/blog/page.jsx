import { getBlogs } from "@/server/cms";
import BlogList from "./BlogList";

/* Blog listing — posts are managed in Admin → Blog */
export default async function BlogPage() {
  return <BlogList blogs={await getBlogs()} />;
}
