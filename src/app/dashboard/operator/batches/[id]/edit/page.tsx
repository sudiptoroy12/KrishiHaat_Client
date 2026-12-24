"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";

import { api } from "@/lib/api";
import { getCrops } from "@/lib/data/crops";
import { DISTRICTS } from "@/lib/districts";
import { assertImageFile, uploadImage, UploadError } from "@/lib/upload";
import type { Batch, Crop } from "@/types";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { FetchError } from "@/components/dashboard/fetch-error";

interface BatchResponse {
  batch: Batch;
}

interface BatchFormValues {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: string;
  minOrderKg: string;
  pricePerKg: string;
  deliveryCharge: string;
}

const initialForm: BatchFormValues = {
  cropId: "",
  title: "",
  description: "",
  image: "",
  district: "",
  harvestDate: "",
  totalKg: "",
  minOrderKg: "",
  pricePerKg: "",
  deliveryCharge: "0",
};

const fieldClass =
  "w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

const labelClass = "mb-2 block text-sm font-medium text-foreground";

export default function EditBatchPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const batchId = params.id;

const [formOverrides, setFormOverrides] =
  useState<Partial<BatchFormValues>>({});
  const [crops, setCrops] = useState<Crop[]>([]);
  const [cropsLoading, setCropsLoading] = useState(true);
  const [cropsError, setCropsError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // A newly staged photo REPLACES the current image URL on save: it is
  // uploaded to ImgBB first and only the returned URL is stored.
  const [pendingPhoto, setPendingPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  // Remember WHICH src failed to load — deriving "broken" from it means a
  // new src is tried again without any state-reset effect.
  const [brokenPreviewSrc, setBrokenPreviewSrc] = useState<string | null>(null);
  const photoPreviewRef = useRef<string | null>(null);

  function setStagedPreview(url: string | null) {
    if (photoPreviewRef.current) URL.revokeObjectURL(photoPreviewRef.current);
    photoPreviewRef.current = url;
    setPhotoPreview(url);
  }

  // Revoke the staged blob URL when the page unmounts.
  useEffect(
    () => () => {
      if (photoPreviewRef.current) URL.revokeObjectURL(photoPreviewRef.current);
    },
    []
  );

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    try {
      assertImageFile(file); // same rules as the server (lib/upload.ts)
    } catch (err) {
      setPhotoError(
        err instanceof UploadError ? err.message : "That file can't be used."
      );
      event.target.value = ""; // allow re-picking the same file
      return;
    }
    setStagedPreview(URL.createObjectURL(file));
    setPendingPhoto(file);
    setPhotoError("");
  }

  const fetchBatch = useCallback(
    () => api.get<BatchResponse>(`/batches/${batchId}`),
    [batchId],
  );

  const { data, error, loading, reload } =
    useProtectedFetch<BatchResponse>(fetchBatch, [batchId]);

  useEffect(() => {
    let active = true;

    async function loadCrops() {
      try {
        const result = await getCrops();

        if (active) {
          setCrops(result);
        }
      } catch {
        if (active) {
          setCropsError("Unable to load crops. Please refresh the page.");
        }
      } finally {
        if (active) {
          setCropsLoading(false);
        }
      }
    }

    loadCrops();

    return () => {
      active = false;
    };
  }, []);
  const form: BatchFormValues = {
  ...initialForm,
  ...(data?.batch
    ? {
        cropId: data.batch.cropId,
        title: data.batch.title,
        description: data.batch.description,
        image: data.batch.image,
        district: data.batch.district,
        harvestDate: data.batch.harvestDate.slice(0, 10),
        totalKg: String(data.batch.totalKg),
        minOrderKg: String(data.batch.minOrderKg),
        pricePerKg: String(data.batch.pricePerKg),
        deliveryCharge: String(data.batch.deliveryCharge),
      }
    : {}),
  ...formOverrides,
};

  // Preview: the staged blob wins; otherwise the stored image URL.
  const previewSrc = photoPreview ?? form.image.trim();
  const previewBroken =
    brokenPreviewSrc !== null && brokenPreviewSrc === previewSrc;


 function updateField(field: keyof BatchFormValues, value: string) {
  setFormOverrides((current) => ({
    ...current,
    [field]: value,
  }));
}

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError("");

    const totalKg = Number(form.totalKg);
    const minOrderKg = Number(form.minOrderKg);
    const pricePerKg = Number(form.pricePerKg);
    const deliveryCharge = Number(form.deliveryCharge);

    if (
      !Number.isInteger(totalKg) ||
      totalKg < 1 ||
      !Number.isInteger(minOrderKg) ||
      minOrderKg < 1
    ) {
      setSaveError("Total quantity and minimum order must be positive whole numbers.");
      return;
    }

    if (minOrderKg > totalKg) {
      setSaveError("Minimum order quantity cannot exceed total quantity.");
      return;
    }

    if (pricePerKg < 1 || deliveryCharge < 0) {
      setSaveError("Please enter a valid price and delivery charge.");
      return;
    }

    if (new Date(`${form.harvestDate}T00:00:00`) < new Date(new Date().toDateString())) {
      setSaveError("Harvest date cannot be in the past.");
      return;
    }

    const pastedImageUrl = form.image.trim();
    if (!pendingPhoto && !pastedImageUrl) {
      setSaveError("Add a batch photo — upload a file or paste an image URL.");
      return;
    }

    const payload = {
      cropId: form.cropId,
      title: form.title.trim(),
      description: form.description.trim(),
      district: form.district,
      harvestDate: form.harvestDate,
      totalKg,
      minOrderKg,
      pricePerKg,
      deliveryCharge,
    };

    try {
      setSaving(true);

      // A staged photo is hosted first; only the ImgBB URL is stored.
      const image = pendingPhoto
        ? await uploadImage(pendingPhoto)
        : pastedImageUrl;
      await api.patch(`/batches/${batchId}`, { ...payload, image });

      setPendingPhoto(null);
      setStagedPreview(null);
      router.push("/dashboard/operator/batches");
      router.refresh();
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : "Unable to update the batch. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Container className="py-12">
        <div className="animate-pulse space-y-5">
          <div className="h-8 w-56 rounded bg-muted" />
          <div className="h-5 w-80 rounded bg-muted" />
          <div className="h-96 rounded-xl bg-muted" />
        </div>
      </Container>
    );
  }

  if (error !== null) {
    return (
      <Container className="py-12">
        <FetchError error={error} retry={reload} />
      </Container>
    );
  }

  if (!data?.batch) {
    return (
      <Container className="py-12">
        <p className="text-muted-foreground">Batch not found.</p>
        <Button href="/dashboard/operator/batches" className="mt-5">
          Back to My Batches
        </Button>
      </Container>
    );
  }

  if (data.batch.status !== "open") {
    return (
      <Container className="py-12">
        <h1 className="text-2xl font-semibold text-foreground">
          This batch cannot be edited
        </h1>
        <p className="mt-2 text-muted-foreground">
          Only open batches can be updated.
        </p>
        <Button href="/dashboard/operator/batches" className="mt-5">
          Back to My Batches
        </Button>
      </Container>
    );
  }

  const currentCropIsAvailable = crops.some(
    (crop) => crop._id === data.batch.cropId,
  );

  return (
    <Container className="py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <Button
            href="/dashboard/operator/batches"
            variant="ghost"
            size="sm"
            className="mb-4"
          >
            ← Back to My Batches
          </Button>

          <h1 className="text-3xl font-bold text-foreground">Edit Batch</h1>
          <p className="mt-2 text-muted-foreground">
            Update the information for your harvest batch.
          </p>
        </div>

        {saveError && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-danger/30 bg-danger/10 p-4 text-sm text-danger"
          >
            {saveError}
          </div>
        )}

        {cropsError && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-danger/30 bg-danger/10 p-4 text-sm text-danger"
          >
            {cropsError}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl border border-border bg-card p-5 sm:p-8"
        >
          <div>
            <label htmlFor="cropId" className={labelClass}>
              Crop
            </label>
            <select
              id="cropId"
              required
              value={form.cropId}
              onChange={(event) => updateField("cropId", event.target.value)}
              disabled={cropsLoading}
              className={fieldClass}
            >
              <option value="">
                {cropsLoading ? "Loading crops..." : "Select a crop"}
              </option>

              {!currentCropIsAvailable && (
                <option value={data.batch.cropId}>
                  {data.batch.cropName} (currently unavailable)
                </option>
              )}

              {crops.map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="title" className={labelClass}>
              Batch Title
            </label>
            <input
              id="title"
              required
              maxLength={120}
              value={form.title}
              onChange={(event) => updateField("title", event.target.value)}
              className={fieldClass}
              placeholder="e.g. Fresh Winter Tomato Harvest"
            />
          </div>

          <div>
            <label htmlFor="description" className={labelClass}>
              Description
            </label>
            <textarea
              id="description"
              required
              rows={4}
              maxLength={2000}
              value={form.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              className={fieldClass}
              placeholder="Describe your harvest..."
            />
          </div>

          <div>
            <span className={labelClass}>Batch photo</span>

            <div className="mb-3 flex items-center gap-4">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border bg-background">
                {previewSrc && !previewBroken ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewSrc}
                    alt="Batch photo preview"
                    className="size-full object-cover"
                    onError={() => setBrokenPreviewSrc(previewSrc)}
                  />
                ) : (
                  <span
                    aria-hidden
                    className="flex size-full items-center justify-center text-2xl"
                  >
                    🌾
                  </span>
                )}
              </div>

              <div className="flex min-w-0 flex-col gap-1">
                <label
                  htmlFor="image-file"
                  className="inline-flex w-fit cursor-pointer items-center rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-muted focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-1 focus-within:ring-offset-background"
                >
                  Choose new photo
                </label>
                <input
                  id="image-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  className="sr-only"
                  onChange={handleImageChange}
                  aria-describedby="image-file-hint"
                />
                <p
                  id="image-file-hint"
                  className="truncate text-xs text-muted-foreground"
                >
                  {pendingPhoto
                    ? pendingPhoto.name
                    : "JPEG, PNG or WebP up to 10MB — hosted on ImgBB."}
                </p>
              </div>
            </div>

            {photoError && (
              <p role="alert" className="mb-2 text-xs font-medium text-danger">
                {photoError}
              </p>
            )}

            <label htmlFor="image" className={labelClass}>
              Image URL
            </label>
            <input
              id="image"
              type="url"
              required={!pendingPhoto}
              value={form.image}
              onChange={(event) => updateField("image", event.target.value)}
              className={fieldClass}
              placeholder="https://example.com/image.jpg"
            />
            {pendingPhoto && (
              <p className="mt-1 text-xs text-muted-foreground">
                A new photo is staged — it replaces the URL above when you save.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="district" className={labelClass}>
              District
            </label>
            <select
              id="district"
              required
              value={form.district}
              onChange={(event) => updateField("district", event.target.value)}
              className={fieldClass}
            >
              <option value="">Select your district</option>
              {DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="harvestDate" className={labelClass}>
              Harvest Date
            </label>
            <input
              id="harvestDate"
              type="date"
              required
              min={new Date().toISOString().slice(0, 10)}
              value={form.harvestDate}
              onChange={(event) =>
                updateField("harvestDate", event.target.value)
              }
              className={fieldClass}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="totalKg" className={labelClass}>
                Total Quantity (kg)
              </label>
              <input
                id="totalKg"
                type="number"
                min="1"
                step="1"
                required
                value={form.totalKg}
                onChange={(event) =>
                  updateField("totalKg", event.target.value)
                }
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor="minOrderKg" className={labelClass}>
                Minimum Order (kg)
              </label>
              <input
                id="minOrderKg"
                type="number"
                min="1"
                step="1"
                required
                value={form.minOrderKg}
                onChange={(event) =>
                  updateField("minOrderKg", event.target.value)
                }
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor="pricePerKg" className={labelClass}>
                Price per kg (৳)
              </label>
              <input
                id="pricePerKg"
                type="number"
                min="1"
                step="0.01"
                required
                value={form.pricePerKg}
                onChange={(event) =>
                  updateField("pricePerKg", event.target.value)
                }
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor="deliveryCharge" className={labelClass}>
                Delivery Charge (৳)
              </label>
              <input
                id="deliveryCharge"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.deliveryCharge}
                onChange={(event) =>
                  updateField("deliveryCharge", event.target.value)
                }
                className={fieldClass}
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              href="/dashboard/operator/batches"
              disabled={saving}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={saving || cropsLoading}>
              {saving ? "Saving Changes..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </Container>
  );
}