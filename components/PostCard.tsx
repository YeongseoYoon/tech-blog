import Link from 'next/link';
import { Post } from '@/lib/mdParser';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const formattedDate = new Date(post.date).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Link href={`/blog/${post.slug}`}>
      <article className="group border-b border-gray-100 dark:border-gray-800 pb-8 last:border-b-0 hover:border-gray-200 dark:hover:border-gray-700 transition-colors">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors leading-snug">
              {post.title}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{formattedDate}</p>
            {post.summary && (
              <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-2 leading-relaxed">
                {post.summary}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span key={tag} className="tag">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
