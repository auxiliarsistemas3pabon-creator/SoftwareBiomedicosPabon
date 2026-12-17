import { useEffect, useMemo, useState } from "react";
import { modelsService } from "@/services/models.service";
import { getApiErrorMessage } from "@/lib/api";
import type { EquipmentModel, ModelInput } from "@/types/equipment/brand";
import type { Brand } from "@/types/equipment/brand";
import { PAGE_SIZE } from "@/utils/catalog/catalog.utils";

type OnChanged = (created?: { brand?: Brand; model?: EquipmentModel }) => void;

// Estado y acciones de los modelos (listado, filtros y CRUD).
export function useCatalogModels(onChanged?: OnChanged) {
  const [allModels, setAllModels] = useState<EquipmentModel[]>([]);
  const [models, setModels] = useState<EquipmentModel[]>([]);
  const [modelCount, setModelCount] = useState(0);
  const [modelPage, setModelPage] = useState(1);
  const [modelLoading, setModelLoading] = useState(true);
  const [modelError, setModelError] = useState<string | null>(null);
  const [modelNameFilter, setModelNameFilter] = useState("");
  const [modelStatusFilter, setModelStatusFilter] = useState("");
  const [modelBrandFilter, setModelBrandFilter] = useState("");
  const [creatingModel, setCreatingModel] = useState(false);
  const [editingModel, setEditingModel] = useState<EquipmentModel | null>(null);
  const [modelForm, setModelForm] = useState<ModelInput>({
    name: "",
    brand: 0,
    is_active: true,
  });
  const [savingModel, setSavingModel] = useState(false);
  const [modelToDelete, setModelToDelete] = useState<EquipmentModel | null>(null);
  const [deletingModel, setDeletingModel] = useState(false);
  const [togglingModelId, setTogglingModelId] = useState<number | null>(null);

  const loadAllModels = async () => {
    try {
      setAllModels(await modelsService.listAll({ ordering: "name" }));
    } catch {
      // El listado paginado sigue funcionando aunque falle el buscador.
    }
  };

  const loadModels = async (
    targetPage = modelPage,
    opts?: { brand?: string; name?: string; status?: string },
  ) => {
    const brand = opts && "brand" in opts ? opts.brand : modelBrandFilter;
    const name = opts && "name" in opts ? opts.name : modelNameFilter;
    const status = opts && "status" in opts ? opts.status : modelStatusFilter;
    setModelLoading(true);
    setModelError(null);
    try {
      const data = await modelsService.listPaginated({
        ordering: "name",
        brand: brand ? Number(brand) : undefined,
        name: name || undefined,
        is_active:
          status === "true" ? true : status === "false" ? false : undefined,
        page: targetPage,
        page_size: PAGE_SIZE,
      });
      setModels(data.results);
      setModelCount(data.count);
      setModelPage(targetPage);
    } catch (err) {
      setModelError(getApiErrorMessage(err, "No se pudieron cargar los modelos"));
    } finally {
      setModelLoading(false);
    }
  };

  useEffect(() => {
    void loadAllModels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadModels(1);
    }, 300);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelNameFilter, modelBrandFilter, modelStatusFilter]);

  const closeModelModal = () => {
    setCreatingModel(false);
    setEditingModel(null);
  };

  const openCreateModel = (brandId: number) => {
    setModelForm({
      name: "",
      brand: brandId,
      is_active: true,
    });
    setCreatingModel(true);
  };

  const openEditModel = (m: EquipmentModel) => {
    setEditingModel(m);
    setModelForm({
      name: m.name,
      brand: m.brand,
      is_active: m.is_active,
    });
  };

  const submitModel = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingModel(true);
    try {
      if (editingModel) {
        await modelsService.update(editingModel.id, {
          name: modelForm.name,
          brand: modelForm.brand,
        });
        closeModelModal();
        await loadModels();
        await loadAllModels();
        onChanged?.();
      } else {
        const created = await modelsService.create({
          name: modelForm.name,
          brand: modelForm.brand,
          is_active: true,
        });
        closeModelModal();
        setModelBrandFilter(String(created.brand));
        setModelNameFilter(created.name);
        setModelStatusFilter("");
        await loadModels(1, {
          brand: String(created.brand),
          name: created.name,
          status: "",
        });
        await loadAllModels();
        onChanged?.({ model: created });
      }
    } catch (err) {
      alert(getApiErrorMessage(err, "Error al guardar el modelo"));
    } finally {
      setSavingModel(false);
    }
  };

  const confirmDeleteModel = async () => {
    if (!modelToDelete) return;
    setDeletingModel(true);
    try {
      await modelsService.remove(modelToDelete.id);
      setModelToDelete(null);
      await loadModels();
      await loadAllModels();
      onChanged?.();
    } catch (err) {
      alert(getApiErrorMessage(err, "No se pudo eliminar el modelo"));
    } finally {
      setDeletingModel(false);
    }
  };

  const changeModelStatus = async (m: EquipmentModel, is_active: boolean) => {
    if (is_active === m.is_active) return;
    const previous = m.is_active;
    setModels((prev) =>
      prev.map((it) => (it.id === m.id ? { ...it, is_active } : it)),
    );
    setTogglingModelId(m.id);
    try {
      const updated = await modelsService.update(m.id, { is_active });
      setModels((prev) =>
        prev.map((it) => (it.id === m.id ? { ...it, ...updated } : it)),
      );
      onChanged?.();
    } catch (err) {
      setModels((prev) =>
        prev.map((it) => (it.id === m.id ? { ...it, is_active: previous } : it)),
      );
      alert(getApiErrorMessage(err, "No se pudo actualizar el estado del modelo"));
    } finally {
      setTogglingModelId(null);
    }
  };

  const modelOptions = useMemo(
    () =>
      allModels.map((m) => ({
        value: String(m.id),
        label: m.name,
        hint: m.brand_name,
      })),
    [allModels],
  );

  return {
    models,
    modelCount,
    modelPage,
    modelLoading,
    modelError,
    modelNameFilter,
    setModelNameFilter,
    modelStatusFilter,
    setModelStatusFilter,
    modelBrandFilter,
    setModelBrandFilter,
    creatingModel,
    editingModel,
    modelForm,
    setModelForm,
    savingModel,
    modelToDelete,
    setModelToDelete,
    deletingModel,
    togglingModelId,
    modelOptions,
    loadModels,
    closeModelModal,
    openCreateModel,
    openEditModel,
    submitModel,
    confirmDeleteModel,
    changeModelStatus,
  };
}
