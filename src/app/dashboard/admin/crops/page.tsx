
"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Leaf,
  Upload,
  X,
  LoaderCircle,
} from "lucide-react";

import { api } from "@/lib/api";
import { CATEGORIES } from "@/lib/categories";
import { uploadImage, UploadError } from "@/lib/upload";
import type { Crop, CropCategory } from "@/types";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { FetchError } from "@/components/dashboard/fetch-error";

interface CropsResponse {
  crops: Crop[];
  total: number;
}

interface CropFormValues {
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
}

const EMPTY_FORM: CropFormValues = {
  name: "",
  category: "Vegetable",
  image: "",
  season: "",
  description: "",
};

/** Crop images: JPG, JPEG, PNG or WebP up to 5 MB (subset of server rules). */
const MAX_CROP_IMAGE_BYTES = 5 * 1024 * 1024;
const CROP_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const CROP_IMAGE_ACCEPT = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";

function assertCropImageFile(file: File): void {
  if (!(CROP_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    throw new UploadError("Choose a JPG, JPEG, PNG or WebP image.");
  }
  if (file.size > MAX_CROP_IMAGE_BYTES) {
    throw new UploadError("Image must be 5 MB or smaller.");
  }
}

export default function AdminCropsPage() {
  const fetchCrops = useCallback(
    () => api.get<CropsResponse>("/crops"),
    []
  );

  const { data, error, loading, reload } =
    useProtectedFetch<CropsResponse>(fetchCrops, []);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<Crop | null>(null);
  const [form, setForm] = useState<CropFormValues>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const [previewFailed, setPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Monotonic token so a stale upload response can never overwrite newer state.
  const uploadRequestRef = useRef(0);

  const [deleteTarget, setDeleteTarget] = useState<Crop | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

 const crops = useMemo(() => data?.crops ?? [], [data?.crops]);

  const filteredCrops = useMemo(() => {
    return crops.filter((crop) => {
      const matchesSearch = crop.name
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesCategory =
        categoryFilter === "all" || crop.category === categoryFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && crop.isActive) ||
        (statusFilter === "inactive" && !crop.isActive);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [crops, search, categoryFilter, statusFilter]);

  function resetImageUi() {
    uploadRequestRef.current += 1;
    setUploadingImage(false);
    setImageError("");
    setPreviewFailed(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function openCreateModal() {
    setEditingCrop(null);
    setForm(EMPTY_FORM);
    resetImageUi();
    setModalOpen(true);
  }

  function openEditModal(crop: Crop) {
    setEditingCrop(crop);
    setForm({
      name: crop.name,
      category: crop.category,
      image: crop.image ?? "",
      season: crop.season ?? "",
      description: crop.description ?? "",
    });
    resetImageUi();
    setModalOpen(true);
  }

  function closeModal() {
    if (saving || uploadingImage) return;
    resetImageUi();
    setModalOpen(false);
    setEditingCrop(null);
    setForm(EMPTY_FORM);
  }

  function updateField<K extends keyof CropFormValues>(
    field: K,
    value: CropFormValues[K]
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function handleImageFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const input = event.currentTarget;
    const file = input.files?.[0] ?? null;
    // Allow re-picking the exact same file after validation or replace.
    input.value = "";
    if (!file || uploadingImage || saving) return;

    try {
      assertCropImageFile(file);
    } catch (err) {
      const message =
        err instanceof UploadError
          ? err.message
          : "That file can't be used as a crop image.";
      setImageError(message);
      toast.error(message);
      return;
    }

    const requestId = ++uploadRequestRef.current;
    setUploadingImage(true);
    setImageError("");
    setPreviewFailed(false);

    try {
      // Uploads via POST /api/uploads/image (ImgBB key stays on the server).
      const url = await uploadImage(file);
      if (requestId !== uploadRequestRef.current) return;
      updateField("image", url);
      toast.success("Image uploaded to ImgBB.");
    } catch (err) {
      if (requestId !== uploadRequestRef.current) return;
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Image upload failed. Please try again.";
      setImageError(message);
      toast.error(message);
    } finally {
      if (requestId === uploadRequestRef.current) {
        setUploadingImage(false);
      }
    }
  }

  function handleRemoveImage() {
    if (uploadingImage || saving) return;
    uploadRequestRef.current += 1;
    updateField("image", "");
    setImageError("");
    setPreviewFailed(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast.success("Crop image removed.");
  }

  function handleManualImageChange(value: string) {
    updateField("image", value);
    setImageError("");
    setPreviewFailed(false);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || uploadingImage) return;

    if (form.name.trim().length < 2) {
      toast.error("Crop name must contain at least 2 characters.");
      return;
    }

    setSaving(true);

    const payload = {
      name: form.name.trim(),
      category: form.category,
      image: form.image.trim(),
      season: form.season.trim(),
      description: form.description.trim(),
    };

    try {
      if (editingCrop) {
        await api.patch(`/crops/${editingCrop._id}`, payload);
        toast.success("Crop updated successfully.");
      } else {
        await api.post("/crops", payload);
        toast.success("Crop created successfully.");
      }

      resetImageUi();
      setModalOpen(false);
      setEditingCrop(null);
      setForm(EMPTY_FORM);
      await reload();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to save crop."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(crop: Crop) {
    setUpdatingId(crop._id);

    try {
      await api.patch(`/crops/${crop._id}`, {
        isActive: !crop.isActive,
      });

      toast.success(
        crop.isActive
          ? `${crop.name} deactivated successfully.`
          : `${crop.name} activated successfully.`
      );

      await reload();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to update crop status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    setDeleting(true);

    try {
      await api.delete(`/crops/${deleteTarget._id}`);

      toast.success("Crop deleted successfully.");
      setDeleteTarget(null);
      await reload();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to delete crop. It may be used by existing batches."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Container className="py-8 sm:py-10">
      <div className="space-y-7">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-primary">
              Administration
            </p>
            <h1 className="mt-1 text-2xl font-bold text-heading sm:text-3xl">
              Crop Management
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Manage marketplace crops, categories, and availability.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add New Crop
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard label="Total Crops" value={crops.length} />
          <SummaryCard
            label="Active Crops"
            value={crops.filter((crop) => crop.isActive).length}
          />
          <SummaryCard
            label="Inactive Crops"
            value={crops.filter((crop) => !crop.isActive).length}
          />
        </div>

        {/* Filters */}
        <div className="grid gap-3 rounded-xl border border-border bg-surface p-4 md:grid-cols-[1fr_200px_180px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search crops..."
              className="w-full rounded-lg border border-border bg-background py-3 pl-10 pr-4 text-sm text-heading outline-none transition focus:border-primary"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-3 text-sm text-heading outline-none focus:border-primary"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-3 text-sm text-heading outline-none focus:border-primary"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Results */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-heading">
              Crop List
            </h2>
            <span className="text-sm text-muted-foreground">
              {filteredCrops.length} results
            </span>
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-48 animate-pulse rounded-xl border border-border bg-surface"
                />
              ))}
            </div>
          ) : error ? (
            <FetchError error={error} retry={reload} />
          ) : filteredCrops.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface px-5 py-14 text-center">
              <Leaf className="mx-auto h-10 w-10 text-muted-foreground" />
              <h3 className="mt-3 font-semibold text-heading">
                No crops found
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Try changing your filters or add a new crop.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCrops.map((crop) => (
                <article
                  key={crop._id}
                  className="flex flex-col rounded-xl border border-border bg-surface p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Leaf className="h-5 w-5" />
                    </div>
                    <Badge
                      tone={crop.isActive ? "open" : "closed"}
                    >
                      {crop.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <div className="mt-4 flex-1">
                    <h3 className="text-lg font-semibold text-heading">
                      {crop.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {crop.category}
                    </p>

                    {crop.season && (
                      <p className="mt-3 text-sm text-muted-foreground">
                        Season: {crop.season}
                      </p>
                    )}

                    {crop.description && (
                      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                        {crop.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                    <button
                      type="button"
                      onClick={() => openEditModal(crop)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-heading transition hover:bg-background"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    <button
                      type="button"
                      disabled={updatingId === crop._id}
                      onClick={() => handleToggleStatus(crop)}
                      className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-heading transition hover:bg-background disabled:opacity-50"
                    >
                      {updatingId === crop._id
                        ? "Updating..."
                        : crop.isActive
                          ? "Deactivate"
                          : "Activate"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(crop)}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="crop-modal-title"
            className="my-auto w-full max-w-xl rounded-2xl border border-border bg-surface p-6 shadow-xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2
                  id="crop-modal-title"
                  className="text-xl font-bold text-heading"
                >
                  {editingCrop ? "Edit Crop" : "Add New Crop"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Enter the crop information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving || uploadingImage}
                aria-label="Close modal"
                className="rounded-lg p-2 text-muted-foreground transition hover:bg-background hover:text-heading disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="crop-name"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Crop Name *
                </label>
                <input
                  id="crop-name"
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.name}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                  placeholder="e.g. Mango"
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-heading outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="crop-category"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Category *
                </label>
                <select
                  id="crop-category"
                  required
                  value={form.category}
                  onChange={(event) =>
                    updateField(
                      "category",
                      event.target.value as CropCategory
                    )
                  }
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-heading outline-none focus:border-primary"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="mb-2 block text-sm font-medium text-heading">
                  Crop Image
                </span>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {/* Live preview (ImgBB URL, pasted URL, or placeholder) */}
                  <div className="relative flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
                    {uploadingImage ? (
                      <div
                        className="flex flex-col items-center gap-1.5"
                        role="status"
                        aria-live="polite"
                      >
                        <LoaderCircle className="h-6 w-6 animate-spin text-primary" />
                        <span className="text-[11px] font-medium text-heading">
                          Uploading…
                        </span>
                      </div>
                    ) : form.image.trim() && !previewFailed ? (
                      // eslint-disable-next-line @next/next/no-img-element -- remote ImgBB / pasted preview URLs
                      <img
                        src={form.image.trim()}
                        alt={
                          form.name.trim()
                            ? `${form.name.trim()} preview`
                            : "Crop image preview"
                        }
                        onError={() => setPreviewFailed(true)}
                        className="size-full object-cover"
                      />
                    ) : (
                      <Leaf
                        className="h-8 w-8 text-muted-foreground"
                        aria-hidden
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <input
                      ref={fileInputRef}
                      id="crop-image-file"
                      type="file"
                      accept={CROP_IMAGE_ACCEPT}
                      onChange={handleImageFileChange}
                      disabled={saving || uploadingImage}
                      className="sr-only"
                      aria-label="Choose a crop image from your device"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={saving || uploadingImage}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingImage
                          ? "Uploading..."
                          : form.image.trim()
                            ? "Replace Image"
                            : "Upload from Device"}
                      </button>

                      {form.image.trim() && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          disabled={saving || uploadingImage}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-xs font-semibold text-heading transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      )}
                    </div>

                    <p
                      id="crop-image-hint"
                      className="text-xs text-muted-foreground"
                    >
                      JPG, JPEG, PNG or WebP — max 5 MB. Hosted on ImgBB.
                    </p>
                  </div>
                </div>

                {imageError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-danger">
                    {imageError}
                  </p>
                )}

                <label
                  htmlFor="crop-image"
                  className="mb-2 mt-4 block text-xs font-medium text-heading"
                >
                  Or paste an image URL
                </label>
                <input
                  id="crop-image"
                  type="url"
                  maxLength={2000}
                  value={form.image}
                  onChange={(event) =>
                    handleManualImageChange(event.target.value)
                  }
                  disabled={saving || uploadingImage}
                  aria-describedby="crop-image-hint"
                  placeholder="https://example.com/crop.jpg"
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-heading outline-none transition focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="crop-season"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Season
                </label>
                <input
                  id="crop-season"
                  maxLength={100}
                  value={form.season}
                  onChange={(event) =>
                    updateField("season", event.target.value)
                  }
                  placeholder="e.g. Summer, Winter, All year"
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-heading outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="crop-description"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Description
                </label>
                <textarea
                  id="crop-description"
                  rows={3}
                  maxLength={1000}
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="Write a short description..."
                  className="w-full resize-y rounded-lg border border-border bg-background px-4 py-3 text-sm text-heading outline-none focus:border-primary"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving || uploadingImage}
                  className="rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-heading transition hover:bg-background disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                >
                  {saving && (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  )}
                  {saving
                    ? "Saving..."
                    : editingCrop
                      ? "Save Changes"
                      : "Create Crop"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-crop-title"
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="delete-crop-title"
                  className="text-lg font-bold text-heading"
                >
                  Delete {deleteTarget.name}?
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  This action permanently deletes this crop. Crops already
                  referenced by batches cannot be deleted. You can deactivate
                  those crops instead.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                aria-label="Close confirmation"
                className="rounded-lg p-2 text-muted-foreground hover:bg-background"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-heading hover:bg-background disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleting && (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                )}
                {deleting ? "Deleting..." : "Delete Crop"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold text-heading">{value}</p>
    </div>
  );
}
