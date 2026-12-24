
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { getCrops } from "@/lib/data/crops";
import { DISTRICTS } from "@/lib/districts";
import { assertImageFile, uploadImage, UploadError } from "@/lib/upload";
import type { Crop } from "@/types";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

const inputClass =
  "mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-heading outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function CreateBatchPage() {
  const router = useRouter();
  const harvestDateRef = useRef<HTMLInputElement>(null);

  const [crops, setCrops] = useState<Crop[]>([]);
  const [loadingCrops, setLoadingCrops] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Batch photo: pick a file (validated immediately) or paste a URL. A
  // picked file is uploaded to ImgBB on submit — only its URL is stored.
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState("");
  const imagePreviewRef = useRef<string | null>(null);

  function setPhotoPreview(url: string | null) {
    if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current);
    imagePreviewRef.current = url;
    setImagePreview(url);
  }

  // Revoke the staged blob URL when the page unmounts.
  useEffect(
    () => () => {
      if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current);
    },
    []
  );

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setPhotoPreview(null);
      setImageFile(null);
      setImageError("");
      return;
    }
    try {
      assertImageFile(file); // same rules as the server (lib/upload.ts)
    } catch (err) {
      setPhotoPreview(null);
      setImageFile(null);
      setImageError(
        err instanceof UploadError ? err.message : "That file can't be used."
      );
      event.target.value = ""; // allow re-picking the same file
      return;
    }
    setPhotoPreview(URL.createObjectURL(file));
    setImageFile(file);
    setImageError("");
  }

  useEffect(() => {
    if (harvestDateRef.current) {
      harvestDateRef.current.min = getTodayDate();
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadCrops() {
      try {
        const result = await getCrops();

        if (!cancelled) {
          setCrops(result);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load crops. Please refresh and try again.");
        }
      } finally {
        if (!cancelled) {
          setLoadingCrops(false);
        }
      }
    }

    void loadCrops();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const formData = new FormData(event.currentTarget);
    const pastedImageUrl = String(formData.get("image") || "").trim();

    if (!imageFile && !pastedImageUrl) {
      setError("Add a batch photo — upload a file or paste an image URL.");
      return;
    }
    if (imageFile && pastedImageUrl) {
      setError("Keep either the uploaded photo or the URL — not both.");
      return;
    }

    const payload = {
      cropId: String(formData.get("cropId") || ""),
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      district: String(formData.get("district") || ""),
      harvestDate: String(formData.get("harvestDate") || ""),
      totalKg: Number(formData.get("totalKg")),
      pricePerKg: Number(formData.get("pricePerKg")),
      minOrderKg: Number(formData.get("minOrderKg")),
      deliveryCharge: Number(formData.get("deliveryCharge")),
    };

    if (payload.minOrderKg > payload.totalKg) {
      setError("Minimum order quantity cannot exceed total quantity.");
      return;
    }

    if (payload.harvestDate < getTodayDate()) {
      setError("Harvest date cannot be in the past.");
      return;
    }

    try {
      setSubmitting(true);

      // A picked file is hosted first; only the ImgBB URL is stored.
      const image = imageFile ? await uploadImage(imageFile) : pastedImageUrl;
      await api.post("/batches", { ...payload, image });

      setSuccess("Your batch was created successfully.");

      router.push("/dashboard/operator/batches");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create the batch. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Container className="flex flex-col gap-8">
      {/* Page heading */}
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
          Operator dashboard
        </p>

        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-heading">
          Create New Batch
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Add your upcoming harvest and make it available for pre-orders.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-surface p-5 sm:p-8"
      >
        <div className="flex flex-col gap-8">
          {/* Crop information */}
          <section>
            <h2 className="text-lg font-semibold text-heading">
              Crop Information
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Select the crop and provide basic batch information.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cropId"
                  className="text-sm font-medium text-heading"
                >
                  Select Crop *
                </label>

                <select
                  id="cropId"
                  name="cropId"
                  required
                  disabled={loadingCrops || crops.length === 0}
                  defaultValue=""
                  className={inputClass}
                >
                  <option value="" disabled>
                    {loadingCrops ? "Loading crops..." : "Choose a crop"}
                  </option>

                  {crops.map((crop) => (
                    <option key={crop._id} value={crop._id}>
                      {crop.name} — {crop.category}
                    </option>
                  ))}
                </select>

                {!loadingCrops && crops.length === 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    No active crops are available. Please contact an admin.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="title"
                  className="text-sm font-medium text-heading"
                >
                  Batch Title *
                </label>

                <input
                  id="title"
                  name="title"
                  type="text"
                  required
                  minLength={3}
                  maxLength={100}
                  placeholder="e.g. Fresh Organic Tomato Harvest"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="description"
                  className="text-sm font-medium text-heading"
                >
                  Description *
                </label>

                <textarea
                  id="description"
                  name="description"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  placeholder="Describe your harvest, quality, farming method, and other details..."
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <span className="text-sm font-medium text-heading">
                  Batch photo *
                </span>

                <div className="mt-2 flex items-center gap-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                    {imagePreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imagePreview}
                        alt="Selected batch photo preview"
                        className="size-full object-cover"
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
                      className="inline-flex w-fit cursor-pointer items-center rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-semibold text-heading transition-colors hover:border-primary hover:bg-muted focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-1 focus-within:ring-offset-background"
                    >
                      Choose photo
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
                      {imageFile
                        ? imageFile.name
                        : "JPEG, PNG or WebP up to 10MB — hosted on ImgBB."}
                    </p>
                  </div>
                </div>

                {imageError && (
                  <p
                    role="alert"
                    className="mt-2 text-xs font-medium text-danger"
                  >
                    {imageError}
                  </p>
                )}

                <label
                  htmlFor="image"
                  className="mt-4 block text-sm font-medium text-heading"
                >
                  …or paste an image URL
                </label>

                <input
                  id="image"
                  name="image"
                  type="url"
                  placeholder="https://example.com/your-harvest-image.jpg"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <div className="border-t border-border" />

          {/* Location and harvest date */}
          <section>
            <h2 className="text-lg font-semibold text-heading">
              Location & Harvest
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Provide the harvest location and expected date.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="district"
                  className="text-sm font-medium text-heading"
                >
                  District *
                </label>

                <select
                  id="district"
                  name="district"
                  required
                  defaultValue=""
                  className={inputClass}
                >
                  <option value="" disabled>
                    Select district
                  </option>

                  {DISTRICTS.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="harvestDate"
                  className="text-sm font-medium text-heading"
                >
                  Harvest Date *
                </label>

                <input
                  ref={harvestDateRef}
                  id="harvestDate"
                  name="harvestDate"
                  type="date"
                  required
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <div className="border-t border-border" />

          {/* Quantity and pricing */}
          <section>
            <h2 className="text-lg font-semibold text-heading">
              Quantity & Pricing
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Set your available quantity and selling price.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="totalKg"
                  className="text-sm font-medium text-heading"
                >
                  Total Quantity (kg) *
                </label>

                <input
                  id="totalKg"
                  name="totalKg"
                  type="number"
                  required
                  min="1"
                  step="1"
                  placeholder="e.g. 500"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="minOrderKg"
                  className="text-sm font-medium text-heading"
                >
                  Minimum Order (kg) *
                </label>

                <input
                  id="minOrderKg"
                  name="minOrderKg"
                  type="number"
                  required
                  min="1"
                  step="1"
                  placeholder="e.g. 5"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="pricePerKg"
                  className="text-sm font-medium text-heading"
                >
                  Price Per Kg (৳) *
                </label>

                <input
                  id="pricePerKg"
                  name="pricePerKg"
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  placeholder="e.g. 80"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="deliveryCharge"
                  className="text-sm font-medium text-heading"
                >
                  Delivery Charge (৳) *
                </label>

                <input
                  id="deliveryCharge"
                  name="deliveryCharge"
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  defaultValue="0"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Feedback */}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm text-heading"
            >
              {success}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-6">
            <Button
              href="/dashboard/operator/batches"
              variant="ghost"
              size="md"
            >
              Cancel
            </Button>

            <button
              type="submit"
              disabled={submitting || loadingCrops || crops.length === 0}
              className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Creating Batch..." : "Create Batch"}
            </button>
          </div>
        </div>
      </form>
    </Container>
  );
}
