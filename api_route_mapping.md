# Tài Liệu Đối Chiếu API Để UI Map Theo

> [!NOTE]
> **Không bị 404 khi chưa kịp sửa UI:** Toàn bộ **route cũ** vẫn được giữ song song bằng attribute route tường minh trên controller mới. UI có thể chuyển dần sang **route mới** theo từng nhóm dưới đây.

---

## Tổng Quan Thay Đổi Controller

| Nhóm | Thay đổi | Controller đích |
|---|---|---|
| Client (8 controller nhỏ) | Gộp `ClientAuth`, `Profile`, `ClientVoucher`, `ClientOutput`, `ClientRepair`, `ClientFinanceContract`, `Invoice`, `Catalog` | [ClientController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/ClientController.cs) |
| Lương & Hoa hồng | Gộp `PayrollController` | [CommissionController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/CommissionController.cs) |
| Cấu hình | Gộp `DepositSettingController` | [SettingController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/SettingController.cs) |
| Kho & Sổ kho | Gộp `InventoryLedgersController` | [InventoryReportController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/InventoryReportController.cs) |
| Thống kê & Marketing | Gộp `SalesReportsController`, `MarketingController` | [AnalyticsController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/AnalyticsController.cs) |
| User, Loyalty & Thông báo | Gộp `LoyaltyController`, `NotificationController` | [UserController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/UserController.cs) |
| Chat Tools (AI Sidecar) | Gộp `StoreChatEscalationToolController` | [PublicChatToolsController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/PublicChatToolsController.cs) |
| Sản phẩm (tách từ `ProductController`) | Tách biến thể, giá, và public storefront khỏi `ProductController` (39 → 21 action) | [ProductVariantController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/ProductVariantController.cs), [ProductPriceController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/ProductPriceController.cs), [ClientController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/ClientController.cs) |

---

## 1. Nhóm Client → `ClientController`

| Method | Route cũ (vẫn chạy) | Route mới khuyến nghị | Action | Auth / Tham số |
|---|---|---|---|---|
| `POST` | `/ClientAuth/LoginPhone` | `/Client/LoginPhone` | `LoginPhone` | Public, Body: `LoginPhoneRequest` |
| `POST` | `/ClientAuth/VerifyOtp` | `/Client/VerifyOtp` | `VerifyOtp` | Public, Body: `VerifyOtpRequest` |
| `GET` | `/Profile/GetProfile` | `/Client/GetProfile` | `GetProfile` | `[Authorize]` |
| `PUT` | `/Profile/UpdateProfile` | `/Client/UpdateProfile` | `UpdateProfile` | `[Authorize]`, Body: `UpdateProfileRequest` |
| `GET` | `/ClientVoucher/GetPersonalVouchers` | `/Client/GetPersonalVouchers` | `GetPersonalVouchers` | `[Authorize]` |
| `GET` | `/ClientOutput/GetPersonalOutputs` | `/Client/GetPersonalOutputs` | `GetPersonalOutputs` | `[Authorize]`, Query: `SieveModel` |
| `GET` | `/ClientRepair/GetPersonalRepairs` | `/Client/GetPersonalRepairs` | `GetPersonalRepairs` | `[Authorize]`, Query: `SieveModel` |
| `GET` | `/ClientFinanceContract/GetMyFinanceContracts` | `/Client/GetMyFinanceContracts` | `GetMyFinanceContracts` | `[Authorize]` |
| `GET` | `/Invoice/GetMyInvoices` | `/Client/GetMyInvoices` | `GetMyInvoices` | `[Authorize]` |
| `GET` | `/Invoice/GetInvoiceDetail` | `/Client/GetInvoiceDetail` | `GetInvoiceDetail` | `[Authorize]`, Query: `int id` |
| `GET` | `/Catalog/GetProducts` | `/Client/GetProducts` | `GetProducts` | Public, Query: `search`, `categoryId` |
| `GET` | `/Catalog/GetProductDetail` | `/Client/GetProductDetail` | `GetProductDetail` | Public, Query: `int id` |
| `POST` | `/Catalog/RequestConsultation` | `/Client/RequestConsultation` | `RequestConsultation` | Public, Body: `ConsultationRequest` |
| `GET` | `/Product/GetSitemapSlugs` | `/Product/GetSitemapSlugs` | `GetSitemapSlugs` | Public + `[LocalhostOnly]` |
| `GET` | `/Product/GetProducts` | `/Product/GetProducts` | `GetStoreProducts` | Public, Query: `GetProductsRequest`, `minPrice`, `maxPrice` |
| `GET` | `/Product/GetRecommendations` | `/Product/GetRecommendations` | `GetRecommendations` | Public, Query: `pageSize`, `visitorKey` |
| `POST` | `/Product/TrackView` | `/Product/TrackView` | `TrackView` | Public, Query: `int id`, Body: `TrackProductViewRequest` |
| `GET` | `/Product/GetProductDetailBySlug` | `/Product/GetProductDetailBySlug` | `GetProductDetailBySlug` | Public, Query: `string slug` |
| `GET` | `/Product/GetAttributeLabels` | `/Product/GetAttributeLabels` | `GetAttributeLabels` | Public |

---

## 2. Nhóm Biến Thể Sản Phẩm → `ProductVariantController`

| Method | Route cũ (vẫn chạy) | Route mới khuyến nghị | Action | Quyền / Tham số |
|---|---|---|---|---|
| `GET` | `/Product/GetActiveVariantLiteProducts` | `/ProductVariant/GetActiveVariantLiteProducts` | `GetActiveVariantLiteProducts` | `ProductManagement.View`, Query: `SieveModel` |
| `GET` | `/Product/GetActiveVariantLiteProductsForInventoryReceipt` | `/ProductVariant/GetActiveVariantLiteProductsForInventoryReceipt` | `GetActiveVariantLiteProductsForInventoryReceipt` | `Receipt/PurchaseRequest.Create\|Edit`, Query: `SieveModel` |
| `GET` | `/Product/GetActiveVariantLiteProductsForOutput` | `/ProductVariant/GetActiveVariantLiteProductsForOutput` | `GetActiveVariantLiteProductsForOutput` | `OrderManagement.Create\|Edit`, Query: `SieveModel` |
| `GET` | `/Product/GetVariantByIdForManager` | `/ProductVariant/GetVariantByIdForManager` | `GetVariantByIdForManager` | `ProductManagement.View`, Query: `int id` |
| `GET` | `/Product/GetVariantLiteByProductIdActive` | `/ProductVariant/GetVariantLiteByProductIdActive` | `GetVariantLiteByProductIdActive` | `ProductManagement.View`, Query: `int id` |
| `GET` | `/Product/GetSupplierPricesForVariant` | `/ProductVariant/GetSupplierPricesForVariant` | `GetSupplierPricesForVariant` | Query: `int variantId`, `int? colorId` |
| `POST` | `/Product/GetVariantCartDetailsBatch` | `/ProductVariant/GetVariantCartDetailsBatch` | `GetVariantCartDetailsBatch` | Body: `List<int> variantIds` |

---

## 3. Nhóm Giá Sản Phẩm & Biến Thể → `ProductPriceController`

| Method | Route cũ (vẫn chạy) | Route mới khuyến nghị | Action | Quyền / Tham số |
|---|---|---|---|---|
| `GET` | `/Product/GetProductsForPriceManagement` | `/ProductPrice/GetProductsForPriceManagement` | `GetProductsForPriceManagement` | `ProductManagement.View`, Query: `SieveModel` |
| `PATCH` | `/Product/UpdateProductPrice` | `/ProductPrice/UpdateProductPrice` | `UpdateProductPrice` | `ProductManagement.EditPrice`, Query: `int id`, Body: `UpdateProductPriceCommand` |
| `PATCH` | `/Product/UpdateManyProductPrices` | `/ProductPrice/UpdateManyProductPrices` | `UpdateManyProductPrices` | `ProductManagement.EditPrice`, Body: `UpdateManyProductPricesCommand` |
| `PATCH` | `/Product/UpdateVariantPrice` | `/ProductPrice/UpdateVariantPrice` | `UpdateVariantPrice` | `ProductManagement.EditPrice`, Query: `int variantId`, Body: `UpdateVariantPriceCommand` |
| `PATCH` | `/Product/UpdateManyVariantPrices` | `/ProductPrice/UpdateManyVariantPrices` | `UpdateManyVariantPrices` | `ProductManagement.EditPrice`, Body: `UpdateManyVariantPricesCommand` |

---

## 4. Nhóm Lương & Hoa Hồng → `CommissionController`

| Method | Route đang giữ nguyên | Action | Quyền / Tham số |
|---|---|---|---|
| `GET` | `/Payroll/GetSummary` | `GetSummary` | `Admin/Accountant.PayrollManagement.View`, Query: `month`, `year` |
| `POST` | `/Payroll/Approve` | `Approve` | `Admin/Accountant.PayrollManagement.Configure`, Query: `int id` |

---

## 5. Nhóm Cấu Hình → `SettingController`

| Method | Route đang giữ nguyên | Action | Tham số |
|---|---|---|---|
| `GET` | `/DepositSetting/GetSettings` | `GetDepositSettings` | — |
| `GET` | `/DepositSetting/GetHistory` | `GetDepositHistory` | — |
| `PUT` | `/DepositSetting/UpdateSettings` | `UpdateDepositSettings` | Body: `UpdateDepositSettingRequest` |

---

## 6. Nhóm Kho & Sổ Kho → `InventoryReportController`

| Method | Route đang giữ nguyên | Action | Quyền / Tham số |
|---|---|---|---|
| `GET` | `/InventoryLedgers/GetInventoryLedger` | `GetInventoryLedger` | `Warehouse.ReceiptManagement.View`, Query: `GetInventoryLedgerQuery` |
| `GET` | `/InventoryLedgers/ExportInventoryLedger` | `ExportInventoryLedger` | `Warehouse.ReceiptManagement.View`, Query: `ExportInventoryLedgerQuery` |

---

## 7. Nhóm Thống Kê & Marketing → `AnalyticsController`

| Method | Route đang giữ nguyên | Action | Quyền / Tham số |
|---|---|---|---|
| `GET` | `/SalesReports/GetSalesReport` | `GetSalesReport` | `Admin/Accountant/Factory.DashboardManagement.View` |
| `GET` | `/Marketing/GetVisitorTracking` | `GetVisitorTracking` | `[Authorize]`, Query: `int take = 100` |
| `GET` | `/Marketing/GetProductViewHistory` | `GetProductViewHistory` | `[Authorize]`, Query: `GetProductViewHistoryQuery` |

---

## 8. Nhóm User, Loyalty & Notification → `UserController`

| Method | Route đang giữ nguyên | Action | Ghi chú |
|---|---|---|---|
| `GET` | `/Loyalty/GetMembers` | `GetLoyaltyMembers` | `[Authorize]`, Query: `SieveModel` |
| `GET` | `/Notification/GetNotificationStream` | `GetNotificationStream` | `[Authorize]`, SSE stream |

---

## 9. Nhóm Chat Tools (AI Sidecar) → `PublicChatToolsController`

| Method | Route đang giữ nguyên | Action | Ghi chú |
|---|---|---|---|
| `POST` | `/StoreChatEscalationTool/Escalate` | `Escalate` | `[AllowAnonymous]`, `[LocalhostOnly]`, Body: `EscalateToStaffForChatRequest` |
