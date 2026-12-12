"use client";

import * as React from "react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import FormHelperText from "@mui/material/FormHelperText";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import ArticleIcon from "@mui/icons-material/Article";
import AudioFileIcon from "@mui/icons-material/AudioFile";
import BadgeIcon from "@mui/icons-material/Badge";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import DrawIcon from "@mui/icons-material/Draw";
import EditIcon from "@mui/icons-material/Edit";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import ImageIcon from "@mui/icons-material/Image";
import PersonIcon from "@mui/icons-material/Person";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import VideoFileIcon from "@mui/icons-material/VideoFile";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Controller } from "react-hook-form";
import type { FieldValues } from "react-hook-form";

import { Button } from "../button";
import { ImageCropperDialog } from "./CropperDialog";
import {
  blobToBase64,
  formatFileSize,
  generateId,
  sizeToPixels,
} from "./utils";
import type {
  AcceptPreset,
  ImageUploadProps,
  MultiLayout,
  OutputFormat,
  UploadedFile,
} from "./types";

// ─── Accept type resolver ─────────────────────────────────────────────────────

const ACCEPT_MAP: Record<string, string> = {
  image: "image/*",
  video: "video/*",
  audio: "audio/*",
  pdf: "application/pdf",
  document: ".doc,.docx,.pdf,.odt,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf",
  file: "*/*",
  any: "*/*",
};

function resolveAccept(
  acceptType: AcceptPreset | AcceptPreset[] | undefined,
  accept: string,
): string {
  if (!acceptType) return accept;
  const arr = Array.isArray(acceptType) ? acceptType : [acceptType];
  return arr.map((t) => ACCEPT_MAP[t] ?? t).join(",");
}

// ─── File type icon helper ────────────────────────────────────────────────────

function FileTypeIcon({ mime, sx }: { mime: string; sx?: object }) {
  const Icon = mime.startsWith("image/")
    ? ImageIcon
    : mime.startsWith("video/")
      ? VideoFileIcon
      : mime.startsWith("audio/")
        ? AudioFileIcon
        : ArticleIcon;
  return <Icon sx={sx} />;
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

async function buildUploadedFile(
  file: File,
  outputFormat: OutputFormat,
): Promise<UploadedFile> {
  const preview = URL.createObjectURL(file);
  const base: UploadedFile = {
    id: generateId(),
    file,
    preview,
    name: file.name,
    size: file.size,
    type: file.type,
  };

  if (outputFormat === "base64") {
    base.base64 = await blobToBase64(file);
  }

  return base;
}

// ─── Sortable list item (multi/list layout) ───────────────────────────────────

interface SortableListItemProps {
  file: UploadedFile;
  onRemove: () => void;
  showCroppedResult?: boolean;
}

function SortableListItem({ file, onRemove, showCroppedResult = true }: SortableListItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: file.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 999 : undefined,
  };

  return (
    <Box
      ref={setNodeRef}
      style={style}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        px: 1.5,
        py: 1,
        borderRadius: 1,
        bgcolor: "action.hover",
      }}
    >
      {/* Drag handle */}
      <Box
        {...attributes}
        {...listeners}
        sx={{ color: "text.disabled", cursor: "grab", display: "flex", flexShrink: 0 }}
      >
        <DragIndicatorIcon fontSize="small" />
      </Box>

      {/* Preview / icon */}
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 1,
          overflow: "hidden",
          flexShrink: 0,
          bgcolor: "action.hover",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {file.type.startsWith("image/") ? (
          <img
            src={showCroppedResult ? (file.croppedPreview ?? file.preview) : file.preview}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            alt={file.name}
          />
        ) : (
          <FileTypeIcon mime={file.type} sx={{ fontSize: 22, color: "text.secondary" }} />
        )}
      </Box>

      {/* Name + size */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
          {file.name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {formatFileSize(file.size)}
        </Typography>
      </Box>

      {/* Remove */}
      <IconButton
        size="small"
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
        sx={{ flexShrink: 0, color: "text.secondary" }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}

// ─── Sortable grid item (multi/grid layout) ───────────────────────────────────

interface SortableGridItemProps {
  file: UploadedFile;
  onRemove: () => void;
  onCrop?: () => void;
  showCroppedResult?: boolean;
}

function SortableGridItem({ file, onRemove, onCrop, showCroppedResult = true }: SortableGridItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: file.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : 1,
    zIndex: isDragging ? 999 : undefined,
  };

  return (
    <Box
      ref={setNodeRef}
      style={style}
      sx={{
        position: "relative",
        borderRadius: 1.5,
        overflow: "hidden",
        aspectRatio: "1",
        bgcolor: "action.hover",
        cursor: "grab",
      }}
      {...attributes}
      {...listeners}
    >
      <img
        src={showCroppedResult ? (file.croppedPreview ?? file.preview) : file.preview}
        alt={file.name}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        draggable={false}
      />

      {/* Action buttons overlay */}
      <Box
        sx={{
          position: "absolute",
          top: 4,
          right: 4,
          display: "flex",
          gap: 0.5,
        }}
      >
        {onCrop && (
          <IconButton
            size="small"
            onClick={(e) => { e.stopPropagation(); onCrop(); }}
            aria-label="Crop image"
            sx={{
              bgcolor: "rgba(0,0,0,0.55)",
              color: "white",
              "&:hover": { bgcolor: "rgba(0,0,0,0.75)" },
              p: 0.5,
            }}
          >
            <EditIcon sx={{ fontSize: 14 }} />
          </IconButton>
        )}
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          aria-label={`Remove ${file.name}`}
          sx={{
            bgcolor: "rgba(0,0,0,0.55)",
            color: "white",
            "&:hover": { bgcolor: "rgba(0,0,0,0.75)" },
            p: 0.5,
          }}
        >
          <CloseIcon sx={{ fontSize: 14 }} />
        </IconButton>
      </Box>
    </Box>
  );
}

// ─── Core ImageUpload implementation ─────────────────────────────────────────

function ImageUploadInner<TFieldValues extends FieldValues = FieldValues>(
  props: ImageUploadProps<TFieldValues>,
) {
  const {
    value: valueProp,
    onChange,
    defaultValue,
    outputFormat = "file",
    variant = "avatar",
    shape,
    size = "md",
    multiLayout = "list",
    cropEnabled = false,
    reCropEnabled = true,
    showCroppedResult = true,
    cropAspect = 1,
    cropAspectOptions,
    cropShape = "rect",
    showRotate = false,
    sortEnabled = true,
    accept: acceptRaw = "image/*",
    acceptType,
    maxSize,
    maxFiles = Infinity,
    multiple = false,
    label,
    description,
    hint,
    disabled = false,
    error,
    loading = false,
    sx,
    className,
    textSx,
    cardRadius = 1,
  } = props;

  // Resolve accept string from preset or raw value
  const accept = resolveAccept(acceptType, acceptRaw);

  const theme = useTheme();
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── File state (uncontrolled fallback) ────────────────────────────────
  const isControlled = valueProp !== undefined;
  const [internalFiles, setInternalFiles] = useState<UploadedFile[]>(() => {
    if (!defaultValue) return [];
    return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
  });

  const files: UploadedFile[] = isControlled
    ? valueProp
      ? Array.isArray(valueProp) ? valueProp : [valueProp]
      : []
    : internalFiles;

  // ── Crop dialog state ─────────────────────────────────────────────────
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [cropTargetId, setCropTargetId] = useState<string | null>(null);
  const cropTarget = files.find((f) => f.id === cropTargetId) ?? null;

  // Keep the last valid image src so the Dialog can animate out gracefully
  // without being force-unmounted while MUI's transition still holds DOM refs.
  const [lastCropSrc, setLastCropSrc] = useState<string>("");
  useEffect(() => {
    if (cropTarget?.preview) setLastCropSrc(cropTarget.preview);
  }, [cropTarget?.preview]);

  // ── Drag & drop state ─────────────────────────────────────────────────
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  // ── DnD Kit sensors ──────────────────────────────────────────────────
  const dndSensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // ── Cleanup preview URLs on unmount ──────────────────────────────────
  useEffect(() => {
    return () => {
      files.forEach((f) => {
        URL.revokeObjectURL(f.preview);
        if (f.croppedPreview) URL.revokeObjectURL(f.croppedPreview);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── File processing ───────────────────────────────────────────────────

  const updateFiles = useCallback(
    (next: UploadedFile[]) => {
      if (!isControlled) setInternalFiles(next);
      if (onChange) {
        if (!multiple) {
          onChange(next[0] ?? null);
        } else {
          onChange(next.length > 0 ? next : null);
        }
      }
    },
    [isControlled, onChange, multiple],
  );

  const processFiles = useCallback(
    async (rawFiles: FileList | File[]) => {
      const arr = Array.from(rawFiles);
      setFileError(null);

      const validated = arr.filter((f) => {
        if (maxSize && f.size > maxSize) {
          setFileError(`"${f.name}" exceeds the ${formatFileSize(maxSize)} limit.`);
          return false;
        }
        return true;
      });

      if (validated.length === 0) return;

      const built = await Promise.all(
        validated.map((f) => buildUploadedFile(f, outputFormat)),
      );

      const firstBuilt = built[0];
      const next = multiple
        ? [...files, ...built].slice(0, maxFiles)
        : firstBuilt ? [firstBuilt] : [];

      updateFiles(next);

      // Open crop dialog for the first new image if cropEnabled
      if (cropEnabled && firstBuilt && firstBuilt.type.startsWith("image/")) {
        setCropTargetId(firstBuilt.id);
        setCropDialogOpen(true);
      }
    },
    [files, multiple, maxFiles, maxSize, outputFormat, cropEnabled, updateFiles],
  );

  // ── Input change handler ──────────────────────────────────────────────

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        processFiles(e.target.files);
      }
      // Reset input so the same file can be re-selected
      e.target.value = "";
    },
    [processFiles],
  );

  // ── Drag & drop handlers ──────────────────────────────────────────────

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        processFiles(e.dataTransfer.files);
      }
    },
    [processFiles],
  );

  // ── Remove handlers ───────────────────────────────────────────────────

  const removeFile = useCallback(
    (id: string) => {
      const target = files.find((f) => f.id === id);
      if (target) {
        URL.revokeObjectURL(target.preview);
        if (target.croppedPreview) URL.revokeObjectURL(target.croppedPreview);
      }
      updateFiles(files.filter((f) => f.id !== id));
    },
    [files, updateFiles],
  );

  const removeAll = useCallback(() => {
    files.forEach((f) => {
      URL.revokeObjectURL(f.preview);
      if (f.croppedPreview) URL.revokeObjectURL(f.croppedPreview);
    });
    updateFiles([]);
  }, [files, updateFiles]);

  // ── DnD sort end ──────────────────────────────────────────────────────

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (over && active.id !== over.id) {
        const oldIdx = files.findIndex((f) => f.id === active.id);
        const newIdx = files.findIndex((f) => f.id === over.id);
        updateFiles(arrayMove(files, oldIdx, newIdx));
      }
    },
    [files, updateFiles],
  );

  // ── Crop apply ────────────────────────────────────────────────────────

  const handleCropApply = useCallback(
    async (blob: Blob, croppedPreview: string) => {
      setCropDialogOpen(false);
      const target = files.find((f) => f.id === cropTargetId);
      if (!target) return;

      let finalBlob: Blob | File = blob;
      if (outputFormat === "file") {
        finalBlob = new File([blob], target.name, { type: "image/jpeg" });
      }

      const updated: UploadedFile = {
        ...target,
        croppedPreview,
        croppedBlob: finalBlob,
        base64:
          outputFormat === "base64" ? await blobToBase64(blob) : target.base64,
      };

      updateFiles(files.map((f) => (f.id === cropTargetId ? updated : f)));
      setCropTargetId(null);
    },
    [files, cropTargetId, outputFormat, updateFiles],
  );

  const handleCropCancel = useCallback(() => {
    setCropDialogOpen(false);
    // Remove the file that was pending crop (never committed)
    if (cropTargetId) {
      removeFile(cropTargetId);
    }
    setCropTargetId(null);
  }, [cropTargetId, removeFile]);

  const handleCropReplace = useCallback(() => {
    setCropDialogOpen(false);
    setCropTargetId(null);
    fileInputRef.current?.click();
  }, [fileInputRef]);

  const handleCropRemove = useCallback(() => {
    if (cropTargetId) removeFile(cropTargetId);
    setCropDialogOpen(false);
    setCropTargetId(null);
  }, [cropTargetId, removeFile]);

  // ── Open crop dialog for an existing file ─────────────────────────────

  const openCropForFile = useCallback((id: string) => {
    setCropTargetId(id);
    setCropDialogOpen(true);
  }, []);

  // ── Shared input element ──────────────────────────────────────────────

  const hiddenInput = (
    <input
      ref={fileInputRef}
      id={inputId}
      type="file"
      accept={accept}
      multiple={multiple}
      disabled={disabled}
      onChange={handleInputChange}
      style={{ display: "none" }}
      aria-hidden="true"
    />
  );

  // ── Resolved size (px) ────────────────────────────────────────────────
  const sizePx = sizeToPixels(size);

  // ── Derived shape defaults ────────────────────────────────────────────
  const resolvedShape =
    shape ?? (variant === "avatar" ? "circle" : "rounded");

  const borderRadius =
    resolvedShape === "circle"
      ? "50%"
      : resolvedShape === "square"
        ? "8px"
        : "12px";

  // ── Single-image preview (avatar / button / dropzone) ─────────────────
  const firstFile = files[0];
  const singlePreview =
    !multiple && firstFile
      ? (showCroppedResult ? (firstFile.croppedPreview ?? firstFile.preview) : firstFile.preview)
      : null;

  // Whether re-crop edit controls are shown
  const canReCrop = cropEnabled && reCropEnabled;

  // ─────────────────────────────────────────────────────────────────────
  // ─── Variant renderers ────────────────────────────────────────────────
  // ─────────────────────────────────────────────────────────────────────

  // ── AVATAR ───────────────────────────────────────────────────────────
  if (variant === "avatar") {
    return (
      <Box sx={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 1, ...sx }} className={className}>
        <Box sx={{ position: "relative", display: "inline-flex" }}>
          {/* Avatar button */}
          <Box
            component="button"
            type="button"
            disabled={disabled || loading}
            onClick={() => fileInputRef.current?.click()}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            aria-label={singlePreview ? "Change image" : "Upload image"}
            sx={{
              width: sizePx,
              height: sizePx,
              borderRadius,
              border: singlePreview ? "none" : `1px dashed ${isDragging ? theme.palette.primary.main : theme.palette.divider}`,
              bgcolor: isDragging
                ? alpha(theme.palette.primary.main, 0.06)
                : "transparent",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: disabled ? "not-allowed" : "pointer",
              transition: "border-color 0.2s, background-color 0.2s",
              p: 0,
              position: "relative",
              "&:hover .edit-overlay": (singlePreview && canReCrop)
                ? { opacity: 1 }
                : undefined,
            }}
          >
            {loading ? (
              <CircularProgress size={sizePx * 0.35} />
            ) : singlePreview ? (
              <>
                <img
                  src={singlePreview}
                  alt="Avatar"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                {/* Edit overlay on hover */}
                <Box
                  className="edit-overlay"
                  sx={{
                    position: "absolute",
                    inset: 0,
                    bgcolor: "rgba(0,0,0,0.45)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: 0,
                    transition: "opacity 0.2s",
                    borderRadius,
                  }}
                >
                  <EditIcon sx={{ color: "white", fontSize: sizePx * 0.35 }} />
                </Box>
              </>
            ) : (
              <PersonIcon
                sx={{
                  fontSize: sizePx * 0.5,
                  color: "text.disabled",
                }}
              />
            )}
          </Box>

          {/* Remove button */}
          {singlePreview && !disabled && (
            <IconButton
              size="small"
              onClick={() => removeAll()}
              aria-label="Remove image"
              sx={{
                position: "absolute",
                top: -6,
                right: -6,
                width: 22,
                height: 22,
                bgcolor: "error.main",
                color: "white",
                border: "2px solid",
                borderColor: "background.paper",
                "&:hover": { bgcolor: "error.dark" },
                p: 0,
              }}
            >
              <CloseIcon sx={{ fontSize: 12 }} />
            </IconButton>
          )}
        </Box>

        {/* Labels */}
        {(label || description) && (
          <Box sx={{ textAlign: "center" }}>
            {label && (
              <Typography variant="body2" sx={{ fontWeight: 600, ...textSx?.label }}>
                {label}
              </Typography>
            )}
            {description && (
              <Typography variant="caption" color="text.secondary" sx={textSx?.description}>
                {description}
              </Typography>
            )}
          </Box>
        )}

        {(error || fileError || hint) && (
          <FormHelperText error={!!(error || fileError)} sx={{ textAlign: "center", mt: 0, ...textSx?.hint }}>
            {error || fileError || hint}
          </FormHelperText>
        )}

        {hiddenInput}

        {/* Crop dialog */}
        {cropEnabled && (
          <ImageCropperDialog
            open={cropDialogOpen}
            imageSrc={lastCropSrc}
            aspect={cropAspect}
            aspectOptions={cropAspectOptions}
            cropShape={cropShape === "round" || resolvedShape === "circle" ? "round" : "rect"}
            showRotate={showRotate}
            onApply={handleCropApply}
            onCancel={handleCropCancel}
            onReplace={handleCropReplace}
            onRemove={handleCropRemove}
          />
        )}
      </Box>
    );
  }

  // ── BUTTON ───────────────────────────────────────────────────────────
  if (variant === "button") {
    const thumbSize = Math.max(sizePx, 80);
    return (
      <Box sx={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 1.5, ...sx }} className={className}>
        {/* Thumbnail — top */}
        <Box
          sx={{
            width: thumbSize,
            height: thumbSize,
            borderRadius,
            overflow: "hidden",
            bgcolor: singlePreview ? "transparent" : "action.hover",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: singlePreview ? "none" : `1px dashed ${theme.palette.divider}`,
            position: "relative",
            cursor: singlePreview ? "default" : "pointer",
          }}
          onClick={singlePreview ? undefined : () => fileInputRef.current?.click()}
        >
          {singlePreview ? (
            <>
              <img
                src={singlePreview}
                alt="Preview"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              {/* Edit overlay */}
              {canReCrop && firstFile && (
                <Box
                  onClick={(e) => { e.stopPropagation(); openCropForFile(firstFile.id); }}
                  sx={{
                    position: "absolute",
                    inset: 0,
                    bgcolor: "rgba(0,0,0,0.4)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: 0,
                    transition: "opacity 0.2s",
                    cursor: "pointer",
                    "&:hover": { opacity: 1 },
                  }}
                >
                  <EditIcon sx={{ color: "white", fontSize: thumbSize * 0.3 }} />
                </Box>
              )}
            </>
          ) : (
            <PersonIcon sx={{ color: "text.disabled", fontSize: thumbSize * 0.5 }} />
          )}
        </Box>

        {/* Button row — bottom */}
        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            variant="contained"
            size="small"
            startIcon={<AddPhotoAlternateIcon />}
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || loading}
          >
            {singlePreview ? "Change" : (label ?? "Upload image")}
          </Button>
          {singlePreview && (
            <IconButton
              size="small"
              onClick={removeAll}
              aria-label="Remove image"
              sx={{ color: "text.secondary" }}
            >
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          )}
        </Stack>

        {(error || fileError || hint || description) && (
          <FormHelperText error={!!(error || fileError)} sx={{ textAlign: "center", mt: 0, ...textSx?.hint }}>
            {error || fileError || description || hint}
          </FormHelperText>
        )}

        {hiddenInput}

        {cropEnabled && (
          <ImageCropperDialog
            open={cropDialogOpen}
            imageSrc={lastCropSrc}
            aspect={cropAspect}
            aspectOptions={cropAspectOptions}
            cropShape={cropShape}
            showRotate={showRotate}
            onApply={handleCropApply}
            onCancel={handleCropCancel}
            onReplace={handleCropReplace}
            onRemove={handleCropRemove}
          />
        )}
      </Box>
    );
  }

  // ── DOCUMENT ──────────────────────────────────────────────────────────
  if (variant === "document") {
    return (
      <Box sx={sx} className={className}>
        <Box
          component="button"
          type="button"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            width: "100%",
            p: 2,
            borderRadius: cardRadius,
            border: "1px dashed",
            borderColor: isDragging
              ? "primary.main"
              : error
                ? "error.main"
                : "divider",
            bgcolor: isDragging
              ? alpha(theme.palette.primary.main, 0.04)
              : "background.paper",
            cursor: disabled ? "not-allowed" : "pointer",
            textAlign: "left",
            transition: "border-color 0.2s, background-color 0.2s",
          }}
        >
          {/* Icon / preview */}
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              bgcolor: singlePreview ? "transparent" : alpha(theme.palette.primary.main, 0.1),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {singlePreview ? (
              <img
                src={singlePreview}
                alt="Preview"
                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }}
              />
            ) : (
              <BadgeIcon sx={{ color: "warning.main", fontSize: 28 }} />
            )}
          </Box>

          {/* Text */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body1" sx={{ fontWeight: 700, ...textSx?.label }}>
              {firstFile ? firstFile.name : label ?? "Upload document"}
              {!files.length && " *"}
            </Typography>
            <Typography variant="body2" color="text.secondary" noWrap sx={textSx?.description}>
              {firstFile
                ? formatFileSize(firstFile.size)
                : description ?? "Click or drag to upload"}
            </Typography>
          </Box>

          {/* Actions when file loaded */}
          {files.length > 0 && (
            <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
              {canReCrop && firstFile && (
                <IconButton
                  component="span"
                  size="small"
                  onClick={(e: React.MouseEvent) => {
                    e.stopPropagation();
                    openCropForFile(firstFile.id);
                  }}
                  aria-label="Crop image"
                  sx={{ color: "primary.main" }}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
              )}
              <IconButton
                component="span"
                size="small"
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  removeAll();
                }}
                aria-label="Remove file"
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Stack>
          )}
        </Box>

        {(error || fileError || hint) && (
          <FormHelperText error={!!(error || fileError)} sx={{ mt: 0.5, ...textSx?.hint }}>
            {error || fileError || hint}
          </FormHelperText>
        )}

        {hiddenInput}

        {cropEnabled && (
          <ImageCropperDialog
            open={cropDialogOpen}
            imageSrc={lastCropSrc}
            aspect={cropAspect}
            aspectOptions={cropAspectOptions}
            cropShape={cropShape}
            showRotate={showRotate}
            onApply={handleCropApply}
            onCancel={handleCropCancel}
            onReplace={handleCropReplace}
            onRemove={handleCropRemove}
          />
        )}
      </Box>
    );
  }

  // ── SIGNATURE ────────────────────────────────────────────────────────
  if (variant === "signature") {
    return (
      <Box sx={sx} className={className}>
        {!firstFile ? (
          /* ── Empty state: dashed card with icon ── */
          <Box
            component="button"
            type="button"
            disabled={disabled}
            onClick={() => fileInputRef.current?.click()}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            sx={{
              width: "100%",
              border: "1.5px dashed",
              borderColor: isDragging
                ? "primary.main"
                : error
                  ? "error.main"
                  : alpha(theme.palette.text.secondary, 0.35),
              borderRadius: cardRadius,
              py: 5,
              px: 3,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1.5,
              cursor: disabled ? "not-allowed" : "pointer",
              bgcolor: isDragging ? alpha(theme.palette.primary.main, 0.04) : "background.paper",
              transition: "border-color 0.2s, background-color 0.2s",
              textAlign: "center",
            }}
          >
            {/* Stacked icon illustration */}
            <Box sx={{ position: "relative", width: 72, height: 72, mb: 0.5 }}>
              {/* Background circle */}
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  bgcolor: alpha(theme.palette.text.secondary, 0.08),
                }}
              />
              {/* Document base */}
              <ArticleIcon
                sx={{
                  position: "absolute",
                  bottom: 2,
                  left: 8,
                  fontSize: 44,
                  color: alpha(theme.palette.text.secondary, 0.45),
                }}
              />
              {/* Draw/signature icon */}
              <DrawIcon
                sx={{
                  position: "absolute",
                  bottom: 8,
                  left: 16,
                  fontSize: 22,
                  color: alpha(theme.palette.text.secondary, 0.7),
                }}
              />
              {/* Upload arrow */}
              <Box
                sx={{
                  position: "absolute",
                  top: 2,
                  right: 6,
                  bgcolor: "warning.main",
                  borderRadius: "50%",
                  width: 26,
                  height: 26,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FileUploadIcon sx={{ fontSize: 16, color: "white" }} />
              </Box>
            </Box>

            <Typography variant="subtitle1" sx={{ fontWeight: 700, ...textSx?.label }}>
              {label ?? "Upload signature"}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 280, ...textSx?.description }}>
              {description ?? "The file should be in JPG/PDF format, not exceeding 2 MB in size"}
            </Typography>
          </Box>
        ) : (
          /* ── Filled state: dark card ── */
          <Box
            sx={{
              borderRadius: cardRadius,
              p: 2,
              bgcolor: theme.palette.mode === "dark"
                ? alpha(theme.palette.common.white, 0.08)
                : "#4d4d4d",
            }}
          >
            {/* Header: title + delete */}
            <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 0.25 }}>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "white", lineHeight: 1.3, ...textSx?.label }}>
                  {label ?? "Signature"}
                </Typography>
                <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.55)", ...textSx?.description }}>
                  {firstFile.name}
                  {" "}|{" "}
                  {formatFileSize(firstFile.size)}
                </Typography>
              </Box>
              <IconButton
                size="small"
                onClick={removeAll}
                aria-label="Remove signature"
                sx={{ color: "rgba(255,255,255,0.7)", "&:hover": { color: "white" }, mt: -0.5, mr: -0.5 }}
              >
                <DeleteOutlineIcon />
              </IconButton>
            </Stack>

            {/* Image preview in white card */}
            <Box
              onClick={canReCrop && firstFile ? () => openCropForFile(firstFile.id) : undefined}
              sx={{
                mt: 1.5,
                bgcolor: "white",
                borderRadius: 2,
                overflow: "hidden",
                cursor: canReCrop ? "pointer" : "default",
                position: "relative",
                minHeight: 100,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {singlePreview ? (
                <img
                  src={singlePreview}
                  alt={firstFile.name}
                  style={{ width: "100%", display: "block", maxHeight: 220, objectFit: "contain" }}
                />
              ) : (
                <Box sx={{ p: 3, color: "text.disabled" }}>
                  <DrawIcon sx={{ fontSize: 48 }} />
                </Box>
              )}
              {canReCrop && firstFile && (
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    bgcolor: "rgba(0,0,0,0.35)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: 0,
                    transition: "opacity 0.2s",
                    "&:hover": { opacity: 1 },
                  }}
                >
                  <EditIcon sx={{ color: "white", fontSize: 32 }} />
                </Box>
              )}
            </Box>
          </Box>
        )}

        {(error || fileError || hint) && (
          <FormHelperText error={!!(error || fileError)} sx={{ mt: 0.5, ...textSx?.hint }}>
            {error || fileError || hint}
          </FormHelperText>
        )}

        {hiddenInput}

        {cropEnabled && (
          <ImageCropperDialog
            open={cropDialogOpen}
            imageSrc={lastCropSrc}
            aspect={cropAspect}
            aspectOptions={cropAspectOptions}
            cropShape={cropShape}
            showRotate={showRotate}
            onApply={handleCropApply}
            onCancel={handleCropCancel}
            onReplace={handleCropReplace}
            onRemove={handleCropRemove}
          />
        )}
      </Box>
    );
  }

  // ── DROPZONE ─────────────────────────────────────────────────────────
  if (variant === "dropzone" || variant === "dropzone-button") {
    const hasButton = variant === "dropzone-button";

    return (
      <Box sx={sx} className={className}>
        <Box
          component={hasButton ? "div" : "button"}
          type={hasButton ? undefined : "button"}
          onClick={!hasButton ? () => fileInputRef.current?.click() : undefined}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          sx={{
            width: "100%",
            minHeight: 180,
            border: "1px dashed",
            borderColor: isDragging
              ? "primary.main"
              : error
                ? "error.main"
                : "divider",
            borderRadius: cardRadius,
            bgcolor: isDragging
              ? alpha(theme.palette.primary.main, 0.06)
              : "background.paper",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 1.5,
            p: 3,
            cursor: !hasButton && !disabled ? "pointer" : "default",
            transition: "border-color 0.2s, background-color 0.2s",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Preview image (single, fills the zone) */}
          {!multiple && singlePreview && (
            <>
              <img
                src={singlePreview}
                alt="Preview"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: 0.22,
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1,
                  zIndex: 1,
                }}
              >
                <img
                  src={singlePreview}
                  alt="Preview"
                  style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 8 }}
                />
                <Typography variant="caption" color="text.secondary">
                  {firstFile?.name} · {firstFile ? formatFileSize(firstFile.size) : ""}
                </Typography>
                <Stack direction="row" spacing={1}>
                  {cropEnabled && firstFile && (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<EditIcon />}
                      onClick={(e) => { e.stopPropagation(); openCropForFile(firstFile.id); }}
                    >
                      Crop
                    </Button>
                  )}
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteOutlineIcon />}
                    onClick={(e) => { e.stopPropagation(); removeAll(); }}
                  >
                    Remove
                  </Button>
                </Stack>
              </Box>
            </>
          )}

          {/* Empty state */}
          {(!singlePreview || multiple) && (
            <>
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  bgcolor: "action.hover",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {loading ? (
                  <CircularProgress size={24} />
                ) : (
                  <ImageIcon sx={{ color: "text.secondary", fontSize: 26 }} />
                )}
              </Box>

              <Box sx={{ textAlign: "center" }}>
                <Typography variant="body1" sx={{ fontWeight: 600, ...textSx?.label }}>
                  {hasButton
                    ? label ?? "Drop your image here"
                    : label ?? "Drop your image here or click to browse"}
                </Typography>
                {description && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, ...textSx?.description }}>
                    {description}
                  </Typography>
                )}
                {maxSize && (
                  <Typography variant="caption" color="text.secondary" sx={textSx?.hint}>
                    Max size: {formatFileSize(maxSize)}
                  </Typography>
                )}
              </Box>

              {hasButton && (
                <Button
                  variant="contained"
                  startIcon={<UploadFileIcon />}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={disabled}
                  sx={{ mt: 0.5 }}
                >
                  Select image
                </Button>
              )}
            </>
          )}
        </Box>

        {(error || fileError || hint) && (
          <FormHelperText error={!!(error || fileError)} sx={{ mt: 0.5, ...textSx?.hint }}>
            {error || fileError || hint}
          </FormHelperText>
        )}

        {hiddenInput}

        {cropEnabled && (
          <ImageCropperDialog
            open={cropDialogOpen}
            imageSrc={lastCropSrc}
            aspect={cropAspect}
            aspectOptions={cropAspectOptions}
            cropShape={cropShape}
            showRotate={showRotate}
            onApply={handleCropApply}
            onCancel={handleCropCancel}
            onReplace={handleCropReplace}
            onRemove={handleCropRemove}
          />
        )}
      </Box>
    );
  }

  // ── MULTI ─────────────────────────────────────────────────────────────
  const isGrid = multiLayout === "grid";

  return (
    <Box sx={sx} className={className}>
      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 1.5 }}
      >
        <Typography variant="body1" sx={{ fontWeight: 700, ...textSx?.label }}>
          {label ?? `Files (${files.length})`}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<UploadFileIcon />}
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || files.length >= maxFiles}
          >
            Add files
          </Button>
          {files.length > 0 && (
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<DeleteOutlineIcon />}
              onClick={removeAll}
              disabled={disabled}
            >
              Remove all
            </Button>
          )}
        </Stack>
      </Stack>

      {/* Drop zone wrapper */}
      <Box
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        sx={{
          border: "1px dashed",
          borderColor: isDragging ? "primary.main" : "divider",
          borderRadius: cardRadius,
          p: isGrid ? 1.5 : 1,
          minHeight: files.length === 0 ? 100 : undefined,
          bgcolor: isDragging
            ? alpha(theme.palette.primary.main, 0.05)
            : "background.paper",
          transition: "border-color 0.2s",
        }}
      >
        {files.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: 100,
              color: "text.disabled",
              gap: 1,
            }}
          >
            <UploadFileIcon />
            <Typography variant="caption">
              {description ?? 'Drop files here or click "Add files"'}
            </Typography>
          </Box>
        ) : sortEnabled ? (
          <DndContext
            sensors={dndSensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={files.map((f) => f.id)}
              strategy={isGrid ? rectSortingStrategy : verticalListSortingStrategy}
            >
              {isGrid ? (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
                    gap: 1,
                  }}
                >
                  {files.map((f) => (
                    <SortableGridItem
                      key={f.id}
                      file={f}
                      onRemove={() => removeFile(f.id)}
                      onCrop={
                        canReCrop && f.type.startsWith("image/")
                          ? () => openCropForFile(f.id)
                          : undefined
                      }
                      showCroppedResult={showCroppedResult}
                    />
                  ))}
                </Box>
              ) : (
                <Stack spacing={0.75}>
                  {files.map((f) => (
                    <SortableListItem
                      key={f.id}
                      file={f}
                      onRemove={() => removeFile(f.id)}
                      showCroppedResult={showCroppedResult}
                    />
                  ))}
                </Stack>
              )}
            </SortableContext>
          </DndContext>
        ) : (
          /* sortEnabled=false — plain list/grid without DnD */
          isGrid ? (
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 1 }}>
              {files.map((f) => (
                <Box key={f.id} sx={{ position: "relative", borderRadius: 1.5, overflow: "hidden", aspectRatio: "1", bgcolor: "action.hover" }}>
                  <img src={showCroppedResult ? (f.croppedPreview ?? f.preview) : f.preview} alt={f.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  <Box sx={{ position: "absolute", top: 4, right: 4, display: "flex", gap: 0.5 }}>
                    {canReCrop && f.type.startsWith("image/") && (
                      <IconButton size="small" onClick={() => openCropForFile(f.id)} aria-label="Crop" sx={{ bgcolor: "rgba(0,0,0,0.55)", color: "white", "&:hover": { bgcolor: "rgba(0,0,0,0.75)" }, p: 0.5 }}>
                        <EditIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    )}
                    <IconButton size="small" onClick={() => removeFile(f.id)} aria-label="Remove" sx={{ bgcolor: "rgba(0,0,0,0.55)", color: "white", "&:hover": { bgcolor: "rgba(0,0,0,0.75)" }, p: 0.5 }}>
                      <CloseIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Box>
                </Box>
              ))}
            </Box>
          ) : (
            <Stack spacing={0.75}>
              {files.map((f) => (
                <Box key={f.id} sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 1.5, py: 1, borderRadius: 1, bgcolor: "action.hover" }}>
                  <Box sx={{ width: 40, height: 40, borderRadius: 1, overflow: "hidden", flexShrink: 0, bgcolor: "background.paper", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {f.type.startsWith("image/") ? (
                      <img src={showCroppedResult ? (f.croppedPreview ?? f.preview) : f.preview} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt={f.name} />
                    ) : (
                      <FileTypeIcon mime={f.type} sx={{ fontSize: 22, color: "text.secondary" }} />
                    )}
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" noWrap sx={{ fontWeight: 500, ...textSx?.label }}>{f.name}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={textSx?.description}>{formatFileSize(f.size)}</Typography>
                  </Box>
                  <IconButton size="small" onClick={() => removeFile(f.id)} aria-label={`Remove ${f.name}`} sx={{ flexShrink: 0, color: "text.secondary" }}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Stack>
          )
        )}
      </Box>

      {(error || fileError || hint) && (
        <FormHelperText error={!!(error || fileError)} sx={{ mt: 0.5, ...textSx?.hint }}>
          {error || fileError || hint}
        </FormHelperText>
      )}

      {hiddenInput}

      {cropEnabled && (
        <ImageCropperDialog
          open={cropDialogOpen}
          imageSrc={lastCropSrc}
          aspect={cropAspect}
          aspectOptions={cropAspectOptions}
          cropShape={cropShape}
          showRotate={showRotate}
          onApply={handleCropApply}
          onCancel={handleCropCancel}
          onReplace={handleCropReplace}
          onRemove={handleCropRemove}
        />
      )}
    </Box>
  );
}

// ─── Public component — with React Hook Form controller wrapper ───────────────

/**
 * `ImageUpload` — A comprehensive image upload widget supporting:
 *
 * - **Variants**: avatar · button · dropzone · dropzone-button · document · multi
 * - **Cropping**: optional full-featured crop dialog with zoom, pan, rotation,
 *   and aspect-ratio selector
 * - **DnD sorting**: multi-file grid / list with @dnd-kit
 * - **Output formats**: `File`, `Blob`, or base64 per uploaded file
 * - **React Hook Form**: pass `control` + `name` for automatic RHF integration
 * - **Dark / light**: inherits the active MUI theme automatically
 *
 * @example
 * // Avatar with circular crop
 * <ImageUpload variant="avatar" cropEnabled cropShape="round" size="lg" />
 *
 * @example
 * // Multi-image grid with DnD sort
 * <ImageUpload variant="multi" multiLayout="grid" multiple maxFiles={8} />
 *
 * @example
 * // React Hook Form
 * <ImageUpload control={control} name="avatar" variant="avatar" cropEnabled />
 */
export function ImageUpload<
  TFieldValues extends FieldValues = FieldValues,
>(props: ImageUploadProps<TFieldValues>) {
  const { control, name, rules, ...rest } = props;

  if (control && name) {
    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field, fieldState }) => (
          <ImageUploadInner
            {...(rest as ImageUploadProps)}
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message ?? rest.error}
          />
        )}
      />
    );
  }

  return <ImageUploadInner {...(rest as ImageUploadProps)} />;
}

ImageUpload.displayName = "ImageUpload";
