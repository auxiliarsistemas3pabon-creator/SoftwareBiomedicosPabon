import { useImperativeHandle, forwardRef } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useAuth } from "@/context/AuthContext";
import { can } from "@/lib/permissions";
import type { Brand, EquipmentModel } from "@/types/equipment/brand";
import { CatalogHeader } from "@/pages/admin/equipment/catalog/CatalogHeader";
import { CatalogBrandsCard } from "@/pages/admin/equipment/catalog/CatalogBrandsCard";
import { CatalogModelsCard } from "@/pages/admin/equipment/catalog/CatalogModelsCard";
import { BrandFormModal } from "@/pages/admin/equipment/catalog/modals/BrandFormModal";
import { ModelFormModal } from "@/pages/admin/equipment/catalog/modals/ModelFormModal";
import { useCatalogBrands } from "@/pages/admin/equipment/catalog/hooks/useCatalogBrands";
import { useCatalogModels } from "@/pages/admin/equipment/catalog/hooks/useCatalogModels";

interface Props {
  // Permite que el componente padre se entere de cambios y refresque sus
  // selects (por ejemplo el formulario de equipos).
  onChanged?: (created?: { brand?: Brand; model?: EquipmentModel }) => void;
}

export interface MarcasModelosPanelHandle {
  openCreateBrand: () => void;
  openCreateModel: (brandId?: number) => void;
}

export const MarcasModelosPanel = forwardRef<MarcasModelosPanelHandle, Props>(
  function MarcasModelosPanel({ onChanged }, ref) {
  const { usuario } = useAuth();
  const role = usuario?.role;
  const canEdit = can(role, "equipment", "edit");
  const canDelete = can(role, "equipment", "delete");

  const m = useCatalogModels(onChanged);
  const b = useCatalogBrands(m.loadModels, onChanged);

  const openCreateModel = (brandId?: number) => {
    const preferred = brandId
      ? b.allBrands.find((x) => x.id === brandId)
      : b.allBrands[0];
    m.openCreateModel(preferred?.id ?? 0);
  };

  const brandColSpan = canEdit || canDelete ? 3 : 2;
  const modelColSpan = canEdit || canDelete ? 4 : 3;

  useImperativeHandle(ref, () => ({
    openCreateBrand: b.openCreateBrand,
    openCreateModel,
  }));

  return (
    <div className="flex flex-col gap-6">
      <CatalogHeader />
      <CatalogBrandsCard
        brandNameFilter={b.brandNameFilter}
        setBrandNameFilter={b.setBrandNameFilter}
        brandStatusFilter={b.brandStatusFilter}
        setBrandStatusFilter={b.setBrandStatusFilter}
        brandError={b.brandError}
        brandLoading={b.brandLoading}
        brands={b.brands}
        brandColSpan={brandColSpan}
        canEdit={canEdit}
        canDelete={canDelete}
        togglingBrandId={b.togglingBrandId}
        changeBrandStatus={b.changeBrandStatus}
        openCreateBrand={b.openCreateBrand}
        openEditBrand={b.openEditBrand}
        setBrandToDelete={b.setBrandToDelete}
        brandCount={b.brandCount}
        brandPage={b.brandPage}
        loadBrands={b.loadBrands}
        brandOptions={b.brandOptions}
      />

      <CatalogModelsCard
        modelNameFilter={m.modelNameFilter}
        setModelNameFilter={m.setModelNameFilter}
        modelBrandFilter={m.modelBrandFilter}
        setModelBrandFilter={m.setModelBrandFilter}
        brandOptions={b.brandOptions}
        modelStatusFilter={m.modelStatusFilter}
        setModelStatusFilter={m.setModelStatusFilter}
        modelError={m.modelError}
        modelLoading={m.modelLoading}
        models={m.models}
        modelColSpan={modelColSpan}
        canEdit={canEdit}
        canDelete={canDelete}
        togglingModelId={m.togglingModelId}
        changeModelStatus={m.changeModelStatus}
        openCreateModel={() => openCreateModel()}
        openEditModel={m.openEditModel}
        setModelToDelete={m.setModelToDelete}
        modelCount={m.modelCount}
        modelPage={m.modelPage}
        loadModels={m.loadModels}
        modelOptions={m.modelOptions}
      />

      <BrandFormModal
        creatingBrand={b.creatingBrand}
        editingBrand={b.editingBrand}
        closeBrandModal={b.closeBrandModal}
        submitBrand={b.submitBrand}
        brandForm={b.brandForm}
        setBrandForm={b.setBrandForm}
        savingBrand={b.savingBrand}
      />

      <ModelFormModal
        creatingModel={m.creatingModel}
        editingModel={m.editingModel}
        closeModelModal={m.closeModelModal}
        submitModel={m.submitModel}
        modelForm={m.modelForm}
        setModelForm={m.setModelForm}
        brandOptions={b.brandOptions}
        savingModel={m.savingModel}
      />

      <ConfirmDialog
        open={!!b.brandToDelete}
        title="Eliminar marca"
        description={`¿Eliminar la marca "${b.brandToDelete?.name}"? Si tiene modelos asociados el backend lo rechazará.`}
        confirmText="Eliminar"
        danger
        loading={b.deletingBrand}
        onConfirm={b.confirmDeleteBrand}
        onClose={() => b.setBrandToDelete(null)}
      />
      <ConfirmDialog
        open={!!m.modelToDelete}
        title="Eliminar modelo"
        description={`¿Eliminar el modelo "${m.modelToDelete?.name}"? Si tiene equipos asociados el backend lo rechazará.`}
        confirmText="Eliminar"
        danger
        loading={m.deletingModel}
        onConfirm={m.confirmDeleteModel}
        onClose={() => m.setModelToDelete(null)}
      />
    </div>
  );
});
