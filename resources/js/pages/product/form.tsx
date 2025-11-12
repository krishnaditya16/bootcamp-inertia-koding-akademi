import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem, Category, Product } from "@/types";
import { Head, router, useForm } from "@inertiajs/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import HeadingSmall from "@/components/heading-small";
import products from "@/routes/products";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: "Products",
    href: products.index().url,
  },
];

interface Props {
  categories: Category[];
  product?: Product;
}

export default function Form({ categories, product }: Props) {
  const { data, setData, post, processing, errors, reset } = useForm({
    category_id: product?.category_id.toString() || "",
    name: product?.name || "",
    description: product?.description || "",
    company: product?.company || "",
    image: null as File | null,
    price: product?.price || 0,
    stock: product?.stock || 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (product) {
      router.post(products.update(product.id).url, {
        ...data,
        _method: "put",
      }, {
        preserveScroll: true,
        onSuccess: () => reset(),
      })
    } else {
      post(products.store().url, {
        preserveScroll: true,
        onSuccess: () => reset(),
      });
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={product ? "Edit Product" : "Create Product"} />

      <div className="p-6">
        <HeadingSmall
          title={`${product ? "Edit" : "Create"} Product`}
          description={`Fill out the form below to ${product ? "edit an existing" : "create a new"} product.`}
        />

        <Separator className="my-8" />

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category */}
          <div className="flex flex-col gap-y-4">
            <Label htmlFor="category_id">Category</Label>
            <Select
              value={data.category_id}
              onValueChange={(value) => setData("category_id", value)}
              disabled={processing}
            >
              <SelectTrigger id="category_id">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories?.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category_id && (
              <p className="text-sm text-red-600">{errors.category_id}</p>
            )}
          </div>

          {/* Name */}
          <div className="flex flex-col gap-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={data.name}
              onChange={(e) => setData("name", e.target.value)}
              disabled={processing}
            />
            {errors.name && (
              <p className="text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* company */}
          <div className="flex flex-col gap-y-2">
            <Label htmlFor="company">Company</Label>
            <Input
              id="company"
              value={data.company}
              onChange={(e) => setData("company", e.target.value)}
              disabled={processing}
            />
            {errors.company && (
              <p className="text-sm text-red-600">{errors.company}</p>
            )}
          </div>


          {/* Price */}
          <div className="flex flex-col gap-y-2">
            <Label htmlFor="price">Price</Label>
            <Input
              id="price"
              type="number"
              value={data.price}
              onChange={(e) => setData("price", Number(e.target.value))}
              disabled={processing}
            />
            {errors.price && (
              <p className="text-sm text-red-600">{errors.price}</p>
            )}
          </div>

          {/* Stock */}
          <div className="flex flex-col gap-y-2">
            <Label htmlFor="stock">Stock</Label>
            <Input
              id="stock"
              type="number"
              value={data.stock}
              onChange={(e) => setData("stock", Number(e.target.value))}
              disabled={processing}
            />
            {errors.stock && (
              <p className="text-sm text-red-600">{errors.stock}</p>
            )}
          </div>

          {/* Image */}
          <div className="flex flex-col gap-y-2">
            <Label htmlFor="image">Image</Label>
            <Input
              id="image"
              type="file"
              onChange={(e) => setData("image", e.target.files?.[0] ?? null)}
              disabled={processing}
            />

            {product?.image && (
              <div className="mt-2">
                <p className="text-sm mb-2">Previous Image</p>
                <img
                  src={`/storage/${product.image}`}
                  alt="Preview"
                  className="h-32 object-cover rounded"
                />
              </div>
            )}

            {errors.image && (
              <p className="text-sm text-red-600">{errors.image}</p>
            )}
          </div>

          {/* Description */}
          <div className="flex flex-col gap-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={data.description}
              onChange={(e) => setData("description", e.target.value)}
              disabled={processing}
            />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description}</p>
            )}
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end">
            <Button type="submit" disabled={processing}>
              {product ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
