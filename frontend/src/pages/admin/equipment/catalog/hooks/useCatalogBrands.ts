import { useEffect, useMemo, useState } from "react";
import { brandsService } from "@/services/brands.service";
import { getApiErrorMessage } from "@/lib/api";
import type { Brand, BrandInput, EquipmentModel } from "@/types/equipment/brand";
import { PAGE_SIZE } from "@/utils/catalog/catalog.utils";

type OnChanged = (created?: { brand?: Brand; model?: EquipmentModel }) => void;

// Estado y acciones de las marcas (listado, filtros y CRUD).
// loadModels llega por parámetro porque al editar o borrar una marca
// hay que recargar los modelos (cada modelo trae el nombre de su marca).
export function useCatalogBrands(
  loadModels: () => Promise<void>,
  onChanged?: OnChanged,
) {
  const [allBrands, setAllBrands] = useState<Brand[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandCount, setBrandCount] = useState(0);
  const [brandPage, setBrandPage] = useState(1);
  const [brandLoading, setBrandLoading] = useState(true);
  const [brandError, setBrandError] = useState<string | null>(null);
  const [brandNameFilter, setBrandNameFilter] = useState("");
  const [brandStatusFilter, setBrandStatusFilter] = useState("");

  const [creatingBrand, setCreatingBrand] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [brandForm, setBrandForm] = useState<BrandInput>({
    name: "",
    is_active: true,
  });
  const [savingBrand, setSavingBrand] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState<Brand | null>(null);
  const [deletingBrand, setDeletingBrand] = useState(false);
  const [togglingBrandId, setTogglingBrandId] = useState<number | null>(null);

  const loadAllBrands = async () => {
    try {
      setAllBrands(await brandsService.listAll({ ordering: "name" }));
    } catch {
      // El listado paginado sigue funcionando aunque falle el select.
    }
  };

  const loadBrands = async (
    targetPage = brandPage,
    opts?: { name?: string; status?: string },
  ) => {
    const name = opts && "name" in opts ? opts.name : brandNameFilter;
    const status = opts && "status" in opts ? opts.status : brandStatusFilter;
    setBrandLoading(true);
    setBrandError(null);
    try {
      const data = await brandsService.listPaginated({
        ordering: "name",
        search: name || undefined,
        is_active:
          status === "true" ? true : status === "false" ? false : undefined,
        page: targetPage,
        page_size: PAGE_SIZE,
      });
      setBrands(data.results);
      setBrandCount(data.count);
      setBrandPage(targetPage);
    } catch (err) {
      setBrandError(getApiErrorMessage(err, "No se pudieron cargar las marcas"));
    } finally {
      setBrandLoading(false);
    }
  };

  useEffect(() => {
    void loadAllBrands();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadBrands(1);
    }, 300);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandNameFilter, brandStatusFilter]);

  const closeBrandModal = () => {
    setCreatingBrand(false);
    setEditingBrand(null);
  };

  const openCreateBrand = () => {
    setBrandForm({ name: "", is_active: true });
    setCreatingBrand(true);
  };

  const openEditBrand = (b: Brand) => {
    setEditingBrand(b);
    setBrandForm({ name: b.name, is_active: b.is_active });
  };

  const submitBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBrand(true);
    try {
      if (editingBrand) {
        await brandsService.update(editingBrand.id, { name: brandForm.name });
        closeBrandModal();
        await loadAllBrands();
        await loadBrands();
        await loadModels();
        onChanged?.();
      } else {
        const created = await brandsService.create({
          name: brandForm.name,
          is_active: true,
        });
        closeBrandModal();
        await loadAllBrands();
        await loadBrands(1);
        onChanged?.({ brand: created });
      }
    } catch (err) {
      alert(getApiErrorMessage(err, "Error al guardar la marca"));
    } finally {
      setSavingBrand(false);
    }
  };

  const confirmDeleteBrand = async () => {
    if (!brandToDelete) return;
    setDeletingBrand(true);
    try {
      await brandsService.remove(brandToDelete.id);
      setBrandToDelete(null);
      await loadAllBrands();
      await loadBrands();
      await loadModels();
      onChanged?.();
    } catch (err) {
      alert(getApiErrorMessage(err, "No se pudo eliminar la marca"));
    } finally {
      setDeletingBrand(false);
    }
  };

  const changeBrandStatus = async (brand: Brand, is_active: boolean) => {
    if (is_active === brand.is_active) return;
    const previous = brand.is_active;
    setBrands((prev) =>
      prev.map((b) => (b.id === brand.id ? { ...b, is_active } : b)),
    );
    setAllBrands((prev) =>
      prev.map((b) => (b.id === brand.id ? { ...b, is_active } : b)),
    );
    setTogglingBrandId(brand.id);
    try {
      const updated = await brandsService.update(brand.id, { is_active });
      setBrands((prev) =>
        prev.map((b) => (b.id === brand.id ? { ...b, ...updated } : b)),
      );
      setAllBrands((prev) =>
        prev.map((b) => (b.id === brand.id ? { ...b, ...updated } : b)),
      );
      onChanged?.();
    } catch (err) {
      setBrands((prev) =>
        prev.map((b) => (b.id === brand.id ? { ...b, is_active: previous } : b)),
      );
      setAllBrands((prev) =>
        prev.map((b) => (b.id === brand.id ? { ...b, is_active: previous } : b)),
      );
      alert(getApiErrorMessage(err, "No se pudo actualizar el estado de la marca"));
    } finally {
      setTogglingBrandId(null);
    }
  };

  const brandOptions = useMemo(
    () => allBrands.map((b) => ({ value: String(b.id), label: b.name })),
    [allBrands],
  );

  return {
    allBrands,
    brands,
    brandCount,
    brandPage,
    brandLoading,
    brandError,
    brandNameFilter,
    setBrandNameFilter,
    brandStatusFilter,
    setBrandStatusFilter,
    creatingBrand,
    editingBrand,
    brandForm,
    setBrandForm,
    savingBrand,
    brandToDelete,
    setBrandToDelete,
    deletingBrand,
    togglingBrandId,
    brandOptions,
    loadBrands,
    closeBrandModal,
    openCreateBrand,
    openEditBrand,
    submitBrand,
    confirmDeleteBrand,
    changeBrandStatus,
  };
}
