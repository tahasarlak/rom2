// src/app/products/[id]/page.tsx — نسخه نهایی و کاملاً به‌روز شده
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { notFound } from "next/navigation";
import Link from "next/link";

import UniversalGallery from "@/components/Universal-details/Gallery";
import DetailHeader from "@/components/Universal-details/DetailHeader";
import PriceBox from "@/components/Universal-details/PriceBox";
import ReadMore from "@/components/Universal-details/ReadMore";
import ShareButton from "@/components/Universal-details/ShareButton";
import AddToCartButton from "@/components/Universal-details/AddToCartButton";
import ShippingModal from "@/components/ShippingModal";
import ItemsGrid from "@/components/Universal-details/ItemsGrid";
import Breadcrumb from "@/components/Universal-details/Breadcrumb";
import ProductCard from "@/components/ProductCard";
import ReviewSection from "@/components/Universal-details/ReviewSection";

import { Award, Package, Sparkles } from "lucide-react";

const getSafeImageArray = (mainImage: string | null, gallery: any): string[] => {
  const images: string[] = [];
  if (mainImage) images.push(mainImage);
  if (Array.isArray(gallery)) {
    gallery.forEach((img: any) => {
      if (typeof img === "string" && img.trim()) images.push(img);
    });
  }
  return images.length > 0 ? images : ["/placeholder.jpg"];
};

export const dynamic = "force-dynamic";
export const revalidate = 60;

export default async function ProductDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { id } = await params;

  const product = await prisma.product.findFirst({
    where: { OR: [{ slug: id }, { id }] },
    include: {
      reviews: {
        include: { user: { select: { name: true, image: true } } },
        orderBy: { createdAt: "desc" },
        take: 50,
      },
      category: true,
      tags: true,
      likes: { where: { userId: session?.user?.id } },
      shippingMethods: { where: { isActive: true }, orderBy: { priority: "asc" } },
    },
  });

  if (!product || !product.isActive || !product.isVisible) notFound();

  const isLiked = product.likes.length > 0;

  const avgRating =
    product.reviews.length > 0
      ? Number(
          (
            product.reviews.reduce((sum, r) => sum + r.rating, 0) /
            product.reviews.length
          ).toFixed(1)
        )
      : 0;

  const price = (product.price as any)?.IRR ?? 0;
  const discountPercent = product.discountPercent ?? 0;

  const relatedProducts = await prisma.product.findMany({
    where: {
      AND: [
        { isActive: true },
        { isVisible: true },
        { id: { not: product.id } },
        {
          OR: [
            product.categoryId ? { categoryId: product.categoryId } : {},
            product.tags.length > 0
              ? {
                  tags: { some: { id: { in: product.tags.map((t: any) => t.id) } } },
                }
              : {},
          ].filter(Boolean),
        },
      ],
    },
    select: {
      id: true,
      title: true,
      slug: true,
      price: true,
      image: true,
      stock: true,
      brand: true,
      discountPercent: true,
      maxDiscountAmount: true,
      _count: { select: { reviews: true } },
      likes: session ? { where: { userId: session.user.id } } : undefined,
    },
    take: 12,
  });

  const breadcrumbItems = [
    { label: "خانه", href: "/" },
    { label: "محصولات", href: "/products" },
    product.category && {
      label: product.category.name,
      href: `/products?category=${product.category.slug}`,
    },
    { label: product.title, href: "" },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <>
      <div className="relative min-h-screen bg-gradient-to-br from-primary/5 via-background to-violet-50/40 overflow-hidden">
        <div className="absolute inset-0 bg-grid-primary/5 [mask-image:radial-gradient(ellipse_at_center,transparent_10%,black)]" />

        <div className="relative container mx-auto max-w-7xl px-6 py-24 lg:py-32">
          <Breadcrumb items={breadcrumbItems} className="mb-16" />

          <div className="grid gap-16 lg:gap-24 lg:grid-cols-2 xl:gap-32">
            {/* گالری چسبنده */}
            <div className="sticky top-28 self-start">
              <UniversalGallery
                images={getSafeImageArray(product.image, product.gallery)}
                discountBadge={
                  discountPercent > 0
                    ? { type: "PERCENTAGE", value: discountPercent }
                    : undefined
                }
                likeId={product.id}
                likeType="product"
                initialLiked={isLiked}
              />
            </div>

            {/* اطلاعات محصول */}
            <div className="space-y-20">
              <div className="rounded-4xl bg-card/96 backdrop-blur-3xl shadow-4xl ring-2 ring-primary/10 p-12 lg:p-20">
                <DetailHeader
                  title={product.title}
                  rating={avgRating}
                  reviewsCount={product.reviews.length}
                  items={[
                    {
                      label: "برند",
                      value: product.brand || "نامشخص",
                      color: "primary",
                    },
                    {
                      label: "دسته‌بندی",
                      value: product.category?.name || "-",
                      color: "violet",
                    },
                    {
                      label: "موجودی",
                      value:
                        product.stock > 0
                          ? `${product.stock.toLocaleString("fa-IR")} عدد`
                          : "ناموجود",
                      color: product.stock > 0 ? "emerald" : "rose",
                    },
                  ]}
                  tags={product.tags}
                />

                <div className="my-20">
                  <PriceBox price={price} discountPercent={discountPercent} size="xl" />
                </div>

                <div className="grid gap-12 md:grid-cols-2">
                  <ShippingModal shippingMethods={product.shippingMethods} />
                  <div className="flex items-center justify-center">
                    <ShareButton title={product.title} size="lg" />
                  </div>
                </div>

                <div className="mt-20">
                  <AddToCartButton productId={product.id} stock={product.stock} />
                </div>

                {/* توضیحات کامل */}
                <div className="mt-32 rounded-4xl bg-muted/60 backdrop-blur-xl p-16 ring-2 ring-border/50 shadow-3xl">
                  <h2 className="mb-12 text-6xl font-black bg-gradient-to-r from-primary to-violet-600 bg-clip-text text-transparent drop-shadow-2xl">
                    توضیحات کامل محصول
                  </h2>
                  <ReadMore maxHeight={500}>
                    {product.description || "توضیحات به‌زودی اضافه می‌شود..."}
                  </ReadMore>
                </div>

                {/* ویژگی‌های ویژه — حالا با کارت‌های لوکس‌تر و هماهنگ‌تر */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-12 mt-32">
                  <div className="group relative overflow-hidden rounded-4xl bg-gradient-to-br from-emerald-500/10 via-emerald-50/80 to-teal-50/80 p-10 shadow-3xl ring-2 ring-emerald-500/20 backdrop-blur-3xl transition-all duration-700 hover:shadow-4xl hover:scale-105 hover:ring-emerald-500/40">
                    <div className="absolute inset-0 bg-gradient-to-tr from-emerald-600/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                    <div className="relative flex items-center gap-8">
                      <div className="rounded-full bg-emerald-500/20 p-6 shadow-2xl ring-4 ring-emerald-500/30">
                        <Award className="h-20 w-20 text-emerald-600 drop-shadow-2xl" />
                      </div>
                      <div>
                        <p className="text-4xl font-black text-emerald-800 drop-shadow-md">
                          ضمانت بازگشت ۷ روزه
                        </p>
                        <p className="text-xl text-muted-foreground mt-2">
                          بدون قید و شرط
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="group relative overflow-hidden rounded-4xl bg-gradient-to-br from-sky-500/10 via-sky-50/80 to-blue-50/80 p-10 shadow-3xl ring-2 ring-sky-500/20 backdrop-blur-3xl transition-all duration-700 hover:shadow-4xl hover:scale-105 hover:ring-sky-500/40">
                    <div className="absolute inset-0 bg-gradient-to-tr from-sky-600/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                    <div className="relative flex items-center gap-8">
                      <div className="rounded-full bg-sky-500/20 p-6 shadow-2xl ring-4 ring-sky-500/30">
                        <Sparkles className="h-20 w-20 text-sky-600 drop-shadow-2xl" />
                      </div>
                      <div>
                        <p className="text-4xl font-black text-sky-800 drop-shadow-md">
                          پشتیبانی ۲۴ ساعته
                        </p>
                        <p className="text-xl text-muted-foreground mt-2">
                          تیم متخصص ما
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* نظرات کاربران */}
          <ReviewSection
            reviews={product.reviews.map((r) => ({
              id: r.id,
              rating: r.rating,
              comment: r.comment,
              createdAt: r.createdAt,
              user: { name: r.user.name ?? "کاربر", image: r.user.image ?? null },
            }))}
            averageRating={avgRating}
            totalReviews={product.reviews.length}
            entityId={product.id}
            entityType="product"
          />

          {/* محصولات مشابه */}
          {relatedProducts.length > 0 && (
            <ItemsGrid
              title="محصولات مشابه"
              subtitle="مشتریانی که این محصول را خریدند، این‌ها را هم پسندیدند"
              columns={4}
              gap="lg"
              className="mt-48"
            >
              {relatedProducts.map((p) => {
                const pPrice = (p.price as any)?.IRR ?? 0;
                return (
                  <ProductCard
                    key={p.id}
                    id={p.id}
                    title={p.title}
                    slug={p.slug}
                    price={pPrice}
                    image={p.image}
                    stock={p.stock}
                    brand={p.brand || undefined}
                    reviewsCount={p._count.reviews}
                    isLiked={!!p.likes?.length}
                    discountPercent={p.discountPercent ?? 0}
                    maxDiscountAmount={p.maxDiscountAmount as any}
                  />
                );
              })}
            </ItemsGrid>
          )}

          {/* بازگشت به فروشگاه */}
          <div className="mt-48 text-center">
            <Link
              href="/products"
              className="group inline-flex items-center gap-12 rounded-full bg-gradient-to-r from-primary via-violet-600 to-primary px-48 py-20 text-7xl font-black text-white shadow-5xl ring-12 ring-primary/30 transition-all duration-700 hover:scale-110 hover:shadow-6xl hover:ring-primary/50"
            >
              <Package className="h-24 w-24 transition-all duration-700 group-hover:rotate-12 group-hover:scale-125" />
              بازگشت به فروشگاه
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}