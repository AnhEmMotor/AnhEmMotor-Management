# QUY CHUẨN CODING SOURCE UI VUE 3 / TYPESCRIPT / VITE

> Handbook chuẩn hóa dành cho Developer và AI — Vue 3 Composition API, TypeScript, Vite, Element Plus, Tailwind CSS, SCSS, Vue Router, Pinia, TanStack Vue Query, Axios, SignalR, SSE.
>
> Phiên bản 1.0 — 01/12/2026. Kế thừa sườn `QUY_CHUAN_CODING_SOURCE_UI_ASP(1).md` và cách phân tầng của handbook Nuxt 4 đã xây dựng trước đó. Đây là quy chuẩn mục tiêu, không phải bản audit repository thực tế. Baseline đề xuất là SPA/CSR; các phiên bản package, endpoint, auth, permission, tên file và cấu hình triển khai phải đối chiếu source thật. Không tự chuyển sang Nuxt, SSR hoặc JavaScript thuần.

## MỤC LỤC

| Phần | Nội dung | Mục |
|---|---|---|
| 0 | Cách đọc và thứ tự ưu tiên | 0.1–0.3 |
| I | UTF-8, tiếng Việt | 1 |
| II | Kiến trúc và trách nhiệm từng tầng | 2–4 |
| III | Vùng sửa và vùng nhạy cảm | 5 |
| IV | Routing, DI, Auth, Context | 6–10 |
| V | Naming | 11–16 |
| VI | Cấu trúc TypeScript và Vue | 17–19 |
| VII | Null, kiểu dữ liệu | 20 |
| VIII | API và response | 21–22 |
| IX | Composable, Query, Mutation | 23–30 |
| X | Utility dùng chung | 31–37 |
| XI | CRUD end-to-end | 38–44 |
| XII | Table, list, paging | 45–48 |
| XIII | Dialog, Drawer, Multi-row | 49–53 |
| XIV | Ngày giờ | 54–55 |
| XV | Event, DOM, lifecycle | 56–58 |
| XVI | Element Plus, Tailwind, SCSS | 59–62 |
| XVII | Layout, plugin, realtime | 63–68 |
| XVIII | Dashboard, ECharts, Leaflet | 69–71 |
| XIX | Dependency, editor, Excel | 72–74 |
| XX | Model, Service, Query, Composable | 75–80 |
| XXI | Permission, bảo mật | 81–84 |
| XXII | Meta, I18n, PWA | 85–88 |
| XXIII | Config, Environment, VPS, CI/CD | 89–90 |
| XXIV | Comment, Format, Lint | 91–93 |
| XXV | Lỗi thường gặp, vùng core | 94–100 |
| XXVI | Tạo module mới | 115–124 |
| XXVII | Quy trình AI | 125–130 |
| XXVIII | Checklist commit | 131 |
| XXIX | Quick reference | 140–153 |
| XXX | Kết luận | — |

# PHẦN 0 — CÁCH ĐỌC VÀ THỨ TỰ ƯU TIÊN

## 0.1. Quy chuẩn thực thi

Ưu tiên yêu cầu nghiệp vụ, contract API và bảo mật; tiếp theo là pattern đã kiểm chứng trong source, handbook này, tài liệu đúng phiên bản thư viện, rồi best practice chung. Nếu source đang khác handbook, ghi nhận sự khác biệt và xin quyết định khi thay đổi kiến trúc ảnh hưởng nhiều module. Không dùng pattern cũ để biện minh cho lỗi bảo mật.

## 0.2. Trước khi viết code

- Đọc `package.json`, lockfile, `vite.config.ts`, `tsconfig*`, cấu hình ESLint/Prettier/Stylelint, `src/main.ts`, router, auth và 1–2 module cùng loại.
- Tìm service, query key, HTTP client, composable, form/table/dialog, utility, locale và realtime manager đã có. Không bịa helper hoặc endpoint.
- Xác định request/response, kiểu ID, trạng thái, quyền, tenant, timezone và nguồn dữ liệu.
- Phân biệt công việc feature với migration kiến trúc. Không nâng package, đổi tên diện rộng hoặc đổi auth trong task nhỏ.

## 0.3. Triết lý coding

Functional, thực dụng, ít tầng trung gian; TypeScript strict, Vue render khai báo; Element Plus cho widget nghiệp vụ, Tailwind cho layout, SCSS cho theme/custom. Một tầng có trách nhiệm riêng. Không tạo class chỉ để mô phỏng C#; không tạo wrapper chỉ bọc một lời gọi không mang thêm giá trị. Không ép mọi module phải có đủ tất cả folder. Tái sử dụng khi thực sự có chung hành vi, không abstract hóa sớm.

# PHẦN I — UTF-8, TIẾNG VIỆT VÀ CHỐNG MOJIBAKE

## 1. Encoding

Mọi file `.vue`, `.ts`, `.js`, `.scss`, `.css`, `.json`, `.md`, `.yml`, `.env` phải dùng UTF-8. File mới ưu tiên không BOM; patch bảo toàn newline/BOM cũ nếu không có yêu cầu chuyển đổi. `index.html` có `<meta charset="UTF-8">`. Không dùng CSS font để chữa lỗi encoding. Rà chuỗi `Ã`, `Â`, `â€`, `áº`, `á»`, `Æ°`, `ðŸ` theo ngữ cảnh, không replace mù. Không ghi ngược output terminal bị lỗi font vào source. Kiểm tra diff có dấu tiếng Việt, đặc biệt file locale và thông báo validation.

# PHẦN II — KIẾN TRÚC SOURCE VÀ TRÁCH NHIỆM TỪNG TẦNG

## 2. Baseline công nghệ

Vue 3 Composition API + TypeScript; Vite; Element Plus; Tailwind CSS + SCSS; Vue Router; Pinia và persisted state; Axios; TanStack Vue Query; Microsoft SignalR và SSE; Apache ECharts; Vue I18n; Leaflet; wangEditor; SheetJS (`xlsx`); ESLint, Prettier, Stylelint; GitHub Actions và VPS. Ví dụ Query dùng API v5; persisted state minh họa `pinia-plugin-persistedstate` có `pick`; kiểm tra lockfile trước khi áp dụng. Tailwind chưa xác định major, không tự dùng cấu hình v4 cho v3. Không tự bổ sung SSR/BFF/PM2.

### 2.1. Luồng chuẩn

```text
Browser / Vue View
  → Composable (nếu có logic điều phối)
  → Query / Mutation (server state)
  → Service (API contract)
  → Axios HTTP client (transport)
  → Backend API (nghiệp vụ, auth, permission)
  → Database (chỉ Backend)
  ← response → Query cache → reactive UI

Pinia ← application state → View/Router
SignalR/SSE → realtime manager → validate event → query cache/refetch hoặc state realtime
```

Không cho View truy cập DB, không coi Vite dev proxy là BFF production. Nếu Backend có BFF thì phải sử dụng đúng contract đang triển khai. Vue Router guard không phải tầng authorization. Module đơn giản được gọi query ngay tại View; không tạo composable chuyển tiếp máy móc.

## 3. Cây thư mục mục tiêu

```text
project/
├── .github/workflows/ci-deploy.yml
├── public/                     # file tĩnh, không secret
├── src/
│   ├── api/http.ts             # Axios instance/interceptor
│   ├── assets/                 # ảnh/font qua build
│   ├── components/common/      # widget chung
│   ├── composables/useCompany.ts
│   ├── constants/company-status.ts
│   ├── directives/             # directive DOM có lý do
│   ├── layouts/AppLayout.vue
│   ├── locales/
│   │   ├── index.ts
│   │   ├── vi/company.ts
│   │   └── en/company.ts
│   ├── models/company.model.ts
│   ├── plugins/query.ts        # QueryClient configuration
│   ├── queries/company.query.ts
│   ├── realtime/               # connection manager SignalR/SSE
│   ├── router/
│   │   ├── index.ts
│   │   ├── guards.ts
│   │   └── modules/company.routes.ts
│   ├── services/company.service.ts
│   ├── stores/settings.store.ts
│   ├── styles/                 # tokens, tailwind.css, theme.scss
│   ├── types/                  # shared types, env/router augmentation
│   ├── utils/                  # pure utilities
│   ├── views/company/
│   │   ├── CompanyList.vue
│   │   └── components/CompanyForm.vue
│   ├── App.vue
│   └── main.ts
├── index.html
├── .env.example
├── vite.config.ts
├── tsconfig.json
├── eslint.config.js
├── stylelint.config.js
├── .prettierrc
├── package.json
└── lockfile
```

Cho phép cấu trúc feature-first nếu source đã chọn (`features/company/{components,queries,services,...}`). Không trộn hai cách chỉ vì một task. Vue/Vite không auto-import các thư mục trên mặc định. Chỉ bỏ import khi dự án thực sự đã cấu hình auto-import và type declarations.

## 4. Giải thích từng tầng

### 4.1. Views — trang nghiệp vụ

**Đầu vào:** route, context người dùng, query/composable. **Đầu ra:** trang hoàn chỉnh, sự kiện người dùng. Tổ chức header/filter/table/form, điều phối layout, loading/error/empty state, chuyển route. Sở hữu state chỉ dùng tại trang. Không biết URL API thật, không tạo Axios, không tự parse token, không tự thao tác DOM để render bảng. Nếu trang lớn, chia theo cụm nghiệp vụ chứ không chia mỗi div thành một component.

### 4.2. Components — giao diện

Nhận props có kiểu; emit sự kiện có kiểu; slot cho nội dung tùy biến. Component form được giữ draft và validation UI; component table nhận rows, selection, paging rồi phát event. Không mutate props hoặc query data. Component common không import service domain; component riêng đặt gần View. Component chuyên biệt ECharts/Leaflet/editor sở hữu instance và cleanup. Không nâng lên common nếu chỉ dùng một màn và chưa có hợp đồng tái sử dụng.

### 4.3. Composables — điều phối logic UI

Gần vai trò JS controller/ViewModel cũ, không phải HTTP Controller. Nhận refs/params, gọi query/mutation, quản lý filter, form mode, selected ID, confirmation, computed, lifecycle; trả API nhỏ rõ nghĩa. Không tạo Axios instance, không tự dựng cache, không truy cập DB, không biến thành service locator. Một composable không nhất thiết dùng lại nhiều nơi nếu nó tách một workflow phức tạp có trách nhiệm rõ. Không bọc một `ref()` bằng hook vô nghĩa.

### 4.4. Queries — server state

Định nghĩa query key, queryFn, enabled, staleTime, retry, mutation và invalidation. Nhận filter reactive đã chuẩn hóa, trả kết quả `useQuery`/`useMutation`. Tất cả tham số ảnh hưởng response phải có trong key, kể cả tenant/scope nếu phù hợp. Chỉ QueryClient quản lý cache API. Không lưu cùng list vào Pinia, không render HTML hoặc mở dialog trong query; side effect UI thuộc View/Composable. Chia key list/detail/report theo domain để invalidation đúng phạm vi.

### 4.5. Services — API contract

Nhận DTO request hoặc params đã typed; khai báo endpoint, method, payload, query params; gọi HTTP client; trả DTO hoặc domain result đã chuẩn hóa. Không import component, router, store UI, ElMessage, query cache. Một method phải đọc được endpoint, method, dữ liệu gửi. Không viết generic endpoint wrapper che contract. Nếu backend envelope thất bại trong HTTP 200 thì phải throw qua adapter đúng contract.

### 4.6. API/HTTP client — hạ tầng transport

Tạo Axios instance theo từng backend có lý do; cấu hình baseURL, timeout, credentials/token, interceptor và xử lý lỗi transport tập trung. Không chứa endpoint nghiệp vụ. Không log token, body nhạy cảm. Không tự động retry POST/PUT nếu không có idempotency. Nếu refresh token, dùng một luồng refresh đồng thời, giới hạn retry và loại trừ login/refresh khỏi vòng lặp. Request bị cancel không hiện toast lỗi như lỗi server.

### 4.7. Models và Types — data contract

`models/` chứa DTO, request, filter, response, form draft theo domain. `types/` chứa type dùng chung thực sự, augmentation và env. Mapper chỉ tạo nếu shape DTO và form khác hoặc cần xử lý dữ liệu có chủ đích. TypeScript không validate JSON runtime. Không đưa field phỏng đoán vào DTO, không dùng `any` để né contract. Không tạo class/model C# tương đương khi interface đủ.

### 4.8. Stores — Pinia application state

Sở hữu theme, locale, sidebar, context phiên đăng nhập, lựa chọn dùng xuyên màn. Không chứa chart/map/editor/hub instance, query cache, toàn bộ list API. Dùng `storeToRefs` khi destructuring state/getters; action gọi theo store. Persist theo allowlist, reset/migrate dữ liệu cũ, không tin persisted permission hoặc auth flag. Logout phải xóa state thuộc user/tenant và query cache nhạy cảm, ngắt realtime.

### 4.9. Router — điều hướng

Tập trung route record, lazy import, layout, typed route meta, guard. Đọc session đã xác minh, route quyền và redirect hợp lệ. Không xem guard như quyền backend. Không mở redirect ra URL tùy ý do query user cung cấp. Không dùng router để gọi business mutation.

### 4.10. Plugins/main.ts — composition root

Khởi tạo Vue app, Pinia, Router, I18n, Vue Query, Element Plus, global style theo thứ tự dependency. `main.ts` tương đồng một phần `Program.cs` của MVC nhưng chỉ là entry Front-end. Không chứa API feature. Không tạo QueryClient mới tại mỗi màn. Không install plugin hai lần. Nếu có auth bootstrap, guard phải chờ kết quả đúng cách; không gọi `useStore` trước khi Pinia active, có thể truyền pinia instance tường minh.

### 4.11. Realtime — SignalR/SSE

Sở hữu connection lifecycle, retry, subscribe/unsubscribe, validate event, resync sau reconnect, account/tenant scope. Phân phối event có kiểu đến query hoặc consumer. Không render DOM. Không tạo mỗi row một connection. Không đưa connection vào persisted store. Không mở hai cơ chế phát cùng một loại event nếu không có yêu cầu.

### 4.12. Layouts

Header, sidebar, breadcrumb, footer, router-view, global provider. Đọc state giao diện và context; không gọi hàng loạt CRUD của mọi màn. Layout không thay quyền Backend. Layout logout dùng luồng auth tập trung.

### 4.13. Utils

Format ngày/số, normalize input, validate primitive, mapping thuần, export helper có contract. Hàm thuần không đọc store/DOM nếu không cần. Trước khi thêm phải tìm helper tương đương. Không gom tất cả nghiệp vụ vào `common.ts` khổng lồ.

### 4.14. Constants

Enum, union literals, status mapping, key có ý nghĩa. Giá trị trạng thái khớp Backend. Label dùng key I18n thay vì hardcode song ngữ. Không lưu dữ liệu API động vào constants.

### 4.15. Locales/Styles/Assets

Locales sở hữu bản dịch; styles sở hữu design tokens và theme; asset source qua Vite hoặc public nếu cần URL cố định. Không nhét logic nghiệp vụ vào SCSS hoặc locale. Không sửa vendor CSS trực tiếp. Không để ảnh/media chưa tối ưu làm nặng initial bundle.

### 4.16. Directives và build artifacts

Directive chỉ cho hành vi DOM cấp thấp có tái sử dụng, phải cleanup trong lifecycle. Không viết directive để thay `v-if`/`v-model` hay phân quyền server. `dist/`, `node_modules/`, generated declarations là vùng sinh tự động: sửa source/config rồi build lại, không sửa tay output.

### 4.17. Mapping với MVC cũ

| MVC | Vue 3 TypeScript | Lưu ý |
|---|---|---|
| Index.cshtml | View `.vue` | Template reactive |
| Partial | Component | Props/emit thay AJAX HTML |
| JS Controller | Composable/script setup | Không phải HTTP Controller |
| S_Company | company.service.ts | API contract |
| ICallBaseApi | api/http.ts | Transport |
| M_/EM_/VM_ | DTO/Form/View data | Type và mapper |
| UseGetData | useQuery | Query cache |
| UseSubmit/Delete/ChangeStatus | useMutation | Invalidate sau success |
| utility_lib.js | utils/ | Không bê helper jQuery sang |
| Program.cs | main.ts/plugins | Front-end composition root |
| appsettings | Vite env | Public, build-time |
| Bootstrap/jQuery | Element Plus/Tailwind/SCSS/Vue | Không DOM render thủ công |

# PHẦN III — VÙNG ĐƯỢC SỬA VÀ VÙNG NHẠY CẢM

## 5. Phân cấp

- Feature: views/domain, component riêng, model, service, query, composable, locale domain, scoped SCSS. Sửa đúng task, kiểm tra luồng liên quan.
- Shared: common components, layout, utilities, tokens, locale common. Tìm reference trước, test nhiều màn sau sửa.
- Core: HTTP interceptor, refresh/session, QueryClient defaults, persisted plugin, router guard, permission, realtime manager, Vite/TS/lint/CI config. Chỉ sửa nếu task thuộc hạ tầng; đánh giá ảnh hưởng, tránh thay contract ngầm.
- Vendor/generated: `node_modules`, `dist`, generated types, minified assets. Không sửa trực tiếp. Lockfile chỉ đổi khi dependency thật sự đổi và bằng package manager đang dùng.

# PHẦN IV — ROUTING, DI, AUTH VÀ CONTEXT

## 6. Route chuẩn

```ts
import type { RouteRecordRaw } from 'vue-router'

export const companyRoutes: RouteRecordRaw[] = [
    {
        path: '/companies',
        name: 'company-list',
        component: () => import('@/views/company/CompanyList.vue'),
        meta: { requiresAuth: true, permission: 'company.view' }
    }
]
```

Tên quyền trên là ví dụ, không tự thêm vào hệ thống thật. Dùng named route khi phù hợp; lazy load màn. Validate route ID là integer dương hoặc string theo contract; không dùng `Number(undefined) || 0` để chuyển ID lỗi thành thêm mới. Route query có thể là array/string/null: normalize rõ. History mode cần server fallback, API không được rơi vào SPA fallback.

## 7. Route meta và guard

```ts
// src/types/router.d.ts
import 'vue-router'

declare module 'vue-router' {
    interface RouteMeta {
        requiresAuth?: boolean
        permission?: string
        titleKey?: string
    }
}
```

Guard phải chờ auth bootstrap hoặc phiên xác minh đang có; tránh redirect loop login/403. Với nested route, rà cả yêu cầu của parent/child, không vô tình bỏ quyền parent do merged meta. Chỉ giữ đường dẫn redirect nội bộ. Guard kiểm soát UX, không cấp quyền thật.

## 8. Composition root

```ts
// main.ts — ví dụ khi dùng full import Element Plus
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import persistedstate from 'pinia-plugin-persistedstate'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import i18n from './locales'

const app = createApp(App)
const pinia = createPinia()
pinia.use(persistedstate)
const queryClient = new QueryClient()
app.use(pinia)
app.use(i18n)
app.use(VueQueryPlugin, { queryClient })
app.use(ElementPlus)
app.use(router)
app.mount('#app')
```

Nếu source dùng auto-import Element Plus thì giữ pattern đó, không đồng thời full import. QueryClient có thể export từ plugin để realtime/auth dùng cùng instance, không tạo bản thứ hai. Không dùng `inject` trong service ngoài setup nếu chưa có cơ chế cung cấp dependency phù hợp.

## 9. Auth, session, persisted state

Ưu tiên theo auth contract thật: HttpOnly Secure cookie hoặc Bearer token. Cookie cross-origin cần CORS credentials và CSRF phù hợp; Bearer token cần quản lý vòng đời, tránh lưu token dài hạn trong localStorage. Không persist password/refresh token. Auth flag phục hồi từ storage không chứng minh phiên còn hợp lệ. Khi login/logout/đổi tenant: đồng bộ quyền và session, hủy query đang chạy, xóa cache thuộc scope cũ, ngắt realtime trước khi dùng scope mới. Chặn kết quả request cũ ghi đè context mới.

## 10. Context và permission

Tập trung `useAuthStore`, permission helper và tenant context nếu source đã có. Không parse JWT để coi claim do client đọc là bằng chứng quyền. ID tenant từ client là input không tin cậy. Dropdown domain gọi service/query của domain, không nhét vào auth store/base helper. Nếu chưa biết auth contract, không tự xây cơ chế mới giữa feature.

# PHẦN V — QUY TẮC ĐẶT TÊN

## 11. File/folder

| Thành phần | Convention đề xuất |
|---|---|
| Component/View | `CompanyList.vue`, `CompanyForm.vue` |
| Composable | `useCompany.ts` |
| Service | `company.service.ts` |
| Query | `company.query.ts` |
| Model | `company.model.ts` |
| Store | `settings.store.ts` |
| Route module | `company.routes.ts` |
| Constant | `company-status.ts` |
| CSS class | kebab-case |
| Locale key | `company.form.name` |

Không tạo `common2.ts`, `company-final.vue`, `helper-new.ts`. Giữ convention đang có khi patch, không rename toàn source ngoài task.

## 12. Hàm

camelCase (`loadData`, `openCreateForm`, `submitForm`, `deleteCompany`, `updateStatus`). Boolean `is...`, `has...`, `can...`. Composable bắt đầu `use` khi dùng reactive/lifecycle hoặc hook. Handler UI `handleSave`/`handlePageChange`. Service method là động từ rõ mục đích (`getList`, `getById`, `create`, `update`, `remove`). Không bê PascalCase function global từ handbook MVC nếu source TS không dùng.

## 13. Biến

`companies`, `selectedCompany`, `companyId`, `totalCount`, `isSubmitting`, `formRef`. Không dùng `data1`, `obj2`, `_list...` như global state mặc định. `const` ưu tiên, `let` nếu cần gán lại; không dùng `var` cho code mới. Ref object dùng `const` dù `.value` thay đổi. Không dùng bool duplicate query state. ID có hậu tố `Id`, collection tên số nhiều.

## 14. Enum, constant, lookup

```ts
export const COMPANY_STATUS = {
    INACTIVE: 0,
    ACTIVE: 1
} as const

export type CompanyStatus =
    typeof COMPANY_STATUS[keyof typeof COMPANY_STATUS]
```

Giá trị là ví dụ. Có thể dùng enum nếu source đã chọn; không trộn cùng domain. Dùng constant khi trạng thái cố định xuất hiện nhiều nơi, không rải magic numbers. `as const` giữ literal type, không đóng băng object runtime. Không suy diễn 0/-1 từ module khác.

## 15. HTML id/class

Chỉ tạo `id` khi cần label, anchor, accessibility hoặc tích hợp cụ thể; không dùng selector ID để điều khiển Vue. ID phải unique nếu component lặp. Dùng template ref cho DOM. Class diễn tả vai trò; dùng Tailwind utility theo quy tắc style, không `beautiful-box` hoặc global selector chồng chéo.

## 16. TypeScript

Type/interface PascalCase; `CompanyDto`, `CompanyForm`, `CreateCompanyRequest`, `UpdateCompanyRequest`, `CompanyListParams`, `PagedResult<T>`. `import type` cho type-only. `interface` phù hợp object DTO; `type` cho union, mapped type, utility type. Không buộc prefix `I`, `M_`, `EM_` kiểu C# nếu source không dùng. Strict mode, không `any`/`@ts-ignore` để chữa lỗi. `unknown` + narrowing tại boundary; `as` chỉ dùng khi có căn cứ, không thay runtime validation.

# PHẦN VI — CẤU TRÚC FILE TYPESCRIPT VÀ VUE

## 17. Thứ tự file

```vue
<script setup lang="ts">
// 1. imports (framework, library, internal, type)
// 2. props/emits/model
// 3. dependencies (router, i18n, composable, store)
// 4. state/ref/constants cục bộ
// 5. computed và query theo dependency
// 6. handlers/workflow
// 7. watch/lifecycle (đăng ký đúng lúc)
</script>

<template>
    <!-- giao diện -->
</template>

<style scoped lang="scss">
/* chỉ style riêng nếu cần */
</style>
```

Không gọi hook trong event handler hoặc sau await tùy tiện; đăng ký trong setup đồng bộ. Đặt dependency trước khi dùng. Service file: imports → contract helper cần thiết → methods nhóm theo nghiệp vụ. Model chỉ type/constants/factory phù hợp, không side effect.

## 18. File lớn

Chia theo cụm có trách nhiệm thật: bộ lọc, bảng, form, báo cáo, map. Tách pure function khi có phép tính độc lập/testable, tách component khi có UI riêng, tách composable khi workflow reactive phức tạp. Không chia mỗi phép gán 2 dòng thành helper. Không nối nhiều `map/filter/reduce` và ternary lồng làm che nghiệp vụ; dùng `for...of` cho nhiều bước. Không cấm `Map`/`Record` typed khi tra cứu lớn có lý do; tránh dynamic object key không kiểm soát.

## 19. Cấu trúc hàm

Nhận input → normalize → validate → early return → gọi query/mutation/service đúng tầng → xử lý kết quả → cập nhật state. Dùng `try/catch/finally` khi cần UI cleanup; không catch rồi trả success giả. `computed` không chứa mutation, network hoặc toast. `watch` dùng cho side effect có chủ đích, không dùng để sao chép mọi computed. Tránh `forEach(async ...)` khi cần await; dùng `for...of` tuần tự hoặc `Promise.all` có kiểm soát song song.

# PHẦN VII — NULL, ÉP KIỂU VÀ DỮ LIỆU

## 20. Quy tắc kiểu dữ liệu

```ts
const displayName = item.name ?? ''
const total = response.total ?? 0 // chỉ nếu contract cho phép
const keyword = input.trim()
const isValidId = Number.isSafeInteger(id) && id > 0
```

- `??` giữ 0/false/chuỗi rỗng; `||` chỉ khi mọi falsy đều có nghĩa fallback.
- `Number('')` và `Number(null)` thành 0; validate trước khi convert. ID số dài có thể phải giữ string để tránh mất precision. Điện thoại/mã có số 0 đầu là string.
- `field?: T` nghĩa có thể thiếu; `field: T | null` nghĩa có field và nullable; không thay nhau tùy ý. `undefined` thường bị bỏ khi JSON serialize; null gửi rõ. Sentinel 0/-1 chỉ theo API contract.
- Không dùng `Boolean('false')` để parse string bool. Không `as DriverDto` từ JSON tùy ý rồi coi đã validate.
- `strictNullChecks`, `unknown` error, `Array.isArray`, type guard ở boundary phù hợp. Không null guard cực đoan cho từng dòng khi dữ liệu đã được xác nhận.

```ts
function parsePositiveId(value: unknown): number | null {
    if (typeof value !== 'number' && typeof value !== 'string') return null
    if (typeof value === 'string' && !/^\d+$/.test(value)) return null
    const id = Number(value)
    return Number.isSafeInteger(id) && id > 0 ? id : null
}
```

Tiền và khối lượng: Backend quyết định precision/rounding chính thức. Front-end format bằng locale, không lấy chuỗi đã format làm giá trị lưu. Tách giá trị hiển thị và giá trị nghiệp vụ.

# PHẦN VIII — RESPONSE ENVELOPE VÀ API

## 21. Contract response

Handbook MVC có `result`, `data`, `data2nd`, `error`, nhưng không khẳng định API Vue dùng cùng envelope. Xác minh bằng Swagger/service hiện hữu. Nếu endpoint dùng HTTP status + DTO trực tiếp thì không ép envelope. Nếu dùng envelope và `result === 1` là thành công, kiểm tra cả business result.

```ts
export interface ApiEnvelope<T> {
    result: number
    data: T | null
    error?: { code: number; message: string } | null
}

export class ApiBusinessError extends Error {
    constructor(message: string, readonly code?: number) {
        super(message)
        this.name = 'ApiBusinessError'
    }
}

export function unwrapData<T>(response: ApiEnvelope<T>): T {
    if (response.result !== 1) {
        throw new ApiBusinessError(
            response.error?.message || 'Yêu cầu không thành công',
            response.error?.code
        )
    }
    if (response.data === null || response.data === undefined) {
        throw new ApiBusinessError('Phản hồi thiếu dữ liệu')
    }
    return response.data
}
```

Ví dụ adapter cho endpoint bắt buộc có data. Delete/204 hoặc success không data dùng adapter khác theo contract, không ép qua `unwrapData`. HTTP 200 không đồng nghĩa nghiệp vụ thành công. Không đổi shape response toàn hệ thống để chữa một endpoint.

## 22. Service và transport

```ts
// src/api/http.ts
import axios from 'axios'

export const http = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 30_000,
    headers: { Accept: 'application/json' }
})
```

Auth/interceptors bổ sung theo cơ chế thật. Giữ `response.data` đúng kiểu Axios; nếu interceptor unwrap, type signature phải khớp runtime, không khai giả. GET dùng `{ params, signal }`; body JSON đúng tên field backend; multipart dùng `FormData` và để browser/Axios thiết lập boundary, không ép header JSON. Blob download kiểm tra response type, filename và revoke object URL. Không đưa token vào URL query trừ cơ chế transport đã được đánh giá và bắt buộc. Không hardcode domain ở từng service.

# PHẦN IX — COMPOSABLE, QUERY VÀ MUTATION

## 23. Thay thế custom-hook.js MVC

Không chép `UseGetData/UseSubmit/UseGetModal` jQuery vào Vue. Dùng `useQuery`, `useMutation`, `el-dialog`, `el-drawer`, form validation và composable theo trách nhiệm. Trước khi dùng wrapper custom, xác nhận file và signature thật. Không tạo wrapper generic cho mọi request chỉ để che TanStack API.

## 24. Query list/detail

Query key phải serializable, ổn định, chứa tất cả params ảnh hưởng response. QueryFn lấy params từ key hoặc snapshot đúng lúc, truyền `signal` vào Axios. Dùng `enabled` cho dependent query; không gọi API ID null. Không gọi `refetch` trong watch nếu key reactive đã tự đổi. `staleTime` là thời gian freshness, `gcTime` là thời gian giữ inactive cache (v5). Retry có giới hạn và không retry 401/403/business validation. Không mutate dữ liệu `query.data` trực tiếp.

## 25. Mở dialog

Mở create với draft mặc định, edit với ID hợp lệ và data chi tiết theo contract. Dialog hiển thị loading/error khi detail chưa xong; không cho lưu draft chưa khởi tạo. Form nhận data snapshot hoặc draft, không dùng reference tới query row để sửa. Khi mở nhanh nhiều ID, response cũ không được ghi vào form mới.

## 26. Drawer/panel

Dùng `el-drawer` hoặc inline master-detail tùy pattern. Route/selection quản lý ID; query detail dùng key theo ID. Khi đóng, reset state riêng và cleanup widget; không xóa toàn cache domain chỉ vì đóng panel.

## 27. Submit

Validate Element Plus Form trước mutation; disable action trong lúc pending, có guard tại điểm submit. Payload map tường minh field cho phép. `mutateAsync` khi cần await workflow. Success đóng form, toast một lần, invalidate key liên quan. Failure giữ draft và hiển thị lỗi; không đóng modal khi API chưa thành công. Backend vẫn validate độc lập.

## 28. Delete

Confirm theo tên/ID bản ghi. Cancel confirmation là thao tác bình thường, không phải lỗi HTTP. Gửi mutation theo ID; sau success invalidate list/detail liên quan, điều chỉnh trang nếu trang cuối rỗng. Không optimistic delete khi nghiệp vụ phụ thuộc nhiều dữ liệu nếu chưa có rollback.

## 29. Change status

Dùng mutation riêng khi API có endpoint riêng. Không gửi nguyên DTO chỉ để sửa một field. Trạng thái chuyển hợp lệ do Backend xác định; UI disable theo permission và trạng thái nhận được, không tự suy luận quyền.

## 30. Callback/lifecycle

Query callbacks không dùng như lifecycle component; API v5 không có `onSuccess` cho useQuery như v4. Dùng computed/watch phù hợp khi thực sự cần side effect. Mutation callbacks đảm nhiệm cache; UI callbacks đảm nhiệm toast/close. Khi query bị hủy, không thông báo lỗi như request thất bại. Optimistic update phải cancel relevant query, snapshot, rollback onError, invalidate onSettled; chỉ dùng khi có lợi rõ.

# PHẦN X — UTILITY VÀ HELPER DÙNG CHUNG

## 31. Error helper

Dùng `axios.isAxiosError`, `axios.isCancel`, `error instanceof Error`; xử lý unknown an toàn. Không hiển thị raw stack trace, SQL error hoặc toàn response. Backend message chỉ hiển thị nếu contract xác định là thông báo người dùng; fallback theo locale. 401 xử lý tập trung; 403 thông báo quyền; 422/400 map lỗi field nếu có schema; 429/5xx retry theo chính sách. Không toast cả interceptor lẫn View cho một lỗi.

## 32. Loading/overlay

Query `isLoading` cho tải đầu, `isFetching` cho background; mutation `isPending` cho submit. Không tạo global loading bool cho nhiều request đồng thời. Dùng `v-loading`, skeleton, disabled; khi refresh nền nên giữ data nếu phù hợp. Không che toàn layout cho request nhỏ.

## 33. Validation và output

Validation rule theo domain, dùng chung nếu thực sự giống. Form trim field có chủ đích; không tự trim password hoặc nội dung rich text. Vue interpolation escape text mặc định; `v-html`, popup Leaflet, ECharts HTML formatter là boundary nguy hiểm, cần sanitize/escape.

## 34. Format

Dùng `Intl.NumberFormat`, `Intl.DateTimeFormat` hoặc helper source. Một nơi định nghĩa format hiển thị. Không parse ngược chuỗi có dấu phẩy/chấm nếu không biết locale. Không dùng `toFixed()` để biến mọi number thành string trong DTO.

## 35. Paging và row key

`row-key` dùng ID ổn định, không index cho dữ liệu thay đổi. Query key chứa page/pageSize/sort/filter. Reset page khi filter đổi. Không paginate thêm lần nữa nếu Backend đã phân trang. Với server paging, total phải lấy theo contract, không lấy `items.length`.

## 36. Widget adapter

ECharts, Leaflet, editor có lifecycle riêng. Component adapter giữ instance non-reactive hoặc `shallowRef` khi cần; cleanup listener/observer/timer. Không xây một helper generic quản mọi widget.

## 37. Khi thêm utility

Tìm bằng search trong source; nếu một thao tác có tên rõ và dùng chung/test độc lập thì tách. Nếu chỉ 2 dòng ở một feature, viết trực tiếp. Không đưa domain logic vào utility global. Không tự thêm thư viện format date hoặc validate nếu source đã đáp ứng.

# PHẦN XI — CRUD END-TO-END CHUẨN

## 38. Phạm vi ví dụ Company

Ví dụ dưới đây thống nhất REST contract giả định: `GET /companies` trả `PagedResult<CompanyDto>`, `GET /companies/:id` trả DTO, `POST`/`PUT` trả DTO, `DELETE` trả 204, `PATCH /companies/:id/status` trả DTO. Không phải endpoint thật. Giả định một scope người dùng đã xác minh, cache được xóa khi đổi scope; nếu đa tenant cần bổ sung scope vào query key. Dùng TanStack Vue Query v5, Vue 3 và Element Plus; import alias `@` đã cấu hình. Auth, I18n bootstrap và permission thật nằm ngoài mẫu CRUD. Chuỗi tiếng Việt ở code minh họa được thay bằng locale keys khi tích hợp dự án đa ngôn ngữ.

## 39. Model và form draft

```ts
// src/models/company.model.ts
export interface CompanyDto {
    id: number
    code: string
    name: string
    isActive: boolean
}

export interface CompanyForm {
    code: string
    name: string
    isActive: boolean
}

export interface CompanyListParams {
    keyword: string
    isActive?: boolean
    page: number
    pageSize: number
}

export interface PagedResult<T> {
    items: T[]
    total: number
}

export type CreateCompanyRequest = CompanyForm

export interface UpdateCompanyInput {
    id: number
    model: CompanyForm
}

export function createCompanyDraft(dto?: CompanyDto): CompanyForm {
    return {
        code: dto?.code ?? '',
        name: dto?.name ?? '',
        isActive: dto?.isActive ?? true
    }
}
```

DTO nhận từ API không bị mutate khi edit. Mapper chọn field form tường minh, giữ false hợp lệ. Nếu API có field server-only, không spread DTO vào payload. Generic type không chứng minh JSON hợp lệ; ở hệ thống có schema validation, dùng parser hiện hữu.

## 40. Service CRUD

```ts
// src/services/company.service.ts
import { http } from '@/api/http'
import type {
    CompanyDto,
    CompanyForm,
    CompanyListParams,
    PagedResult,
    UpdateCompanyInput
} from '@/models/company.model'

export const companyService = {
    async getList(params: CompanyListParams, signal?: AbortSignal) {
        const response = await http.get<PagedResult<CompanyDto>>('/companies', {
            params,
            signal
        })
        return response.data
    },

    async getById(id: number, signal?: AbortSignal) {
        const response = await http.get<CompanyDto>(`/companies/${id}`, { signal })
        return response.data
    },

    async create(model: CompanyForm) {
        const payload = {
            code: model.code,
            name: model.name,
            isActive: model.isActive
        }
        const response = await http.post<CompanyDto>('/companies', payload)
        return response.data
    },

    async update({ id, model }: UpdateCompanyInput) {
        const payload = {
            code: model.code,
            name: model.name,
            isActive: model.isActive
        }
        const response = await http.put<CompanyDto>(`/companies/${id}`, payload)
        return response.data
    },

    async remove(id: number): Promise<void> {
        await http.delete(`/companies/${id}`)
    },

    async updateStatus(input: { id: number; isActive: boolean }) {
        const response = await http.patch<CompanyDto>(
            `/companies/${input.id}/status`,
            { isActive: input.isActive }
        )
        return response.data
    }
}
```

Không gọi `ElMessage`, `router.push` hoặc `invalidateQueries` trong service. Nếu source dùng PascalCase form-data như MVC cũ, map tường minh đúng contract thay vì dùng REST JSON mẫu này.

## 41. Query và mutation

```ts
// src/queries/company.query.ts
import { computed, type Ref } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { companyService } from '@/services/company.service'
import type { CompanyListParams } from '@/models/company.model'

export const companyKeys = {
    all: ['companies'] as const,
    lists: () => ['companies', 'list'] as const,
    list: (params: CompanyListParams) => ['companies', 'list', params] as const,
    detail: (id: number | null) => ['companies', 'detail', id] as const
}

export function useCompanyListQuery(params: Ref<CompanyListParams>) {
    return useQuery({
        queryKey: computed(() => companyKeys.list({ ...params.value })),
        queryFn: ({ queryKey, signal }) => companyService.getList(queryKey[2], signal),
        staleTime: 30_000
    })
}

export function useCompanyDetailQuery(id: Ref<number | null>) {
    return useQuery({
        queryKey: computed(() => companyKeys.detail(id.value)),
        enabled: computed(() => id.value !== null && id.value > 0),
        queryFn: ({ queryKey, signal }) => {
            const companyId = queryKey[2]
            if (companyId === null || companyId <= 0) throw new Error('ID không hợp lệ')
            return companyService.getById(companyId, signal)
        }
    })
}

export function useCompanyMutations() {
    const queryClient = useQueryClient()
    const invalidateLists = () => queryClient.invalidateQueries({ queryKey: companyKeys.lists() })

    const create = useMutation({
        mutationFn: companyService.create,
        onSuccess: async () => { await invalidateLists() }
    })

    const update = useMutation({
        mutationFn: companyService.update,
        onSuccess: async (dto) => {
            queryClient.setQueryData(companyKeys.detail(dto.id), dto)
            await invalidateLists()
        }
    })

    const remove = useMutation({
        mutationFn: companyService.remove,
        onSuccess: async (_, id) => {
            await queryClient.cancelQueries({ queryKey: companyKeys.detail(id) })
            queryClient.removeQueries({ queryKey: companyKeys.detail(id), exact: true })
            await invalidateLists()
        }
    })

    const updateStatus = useMutation({
        mutationFn: companyService.updateStatus,
        onSuccess: async (dto) => {
            queryClient.setQueryData(companyKeys.detail(dto.id), dto)
            await invalidateLists()
        }
    })

    return { create, update, remove, updateStatus }
}
```

`setQueryData` chỉ phù hợp khi API trả DTO đầy đủ và không có rủi ro response cũ ghi đè; nếu partial hoặc concurrent edits phức tạp, invalidate detail thay vì set. Không tự cập nhật tất cả list cache bằng phép gán khi chưa biết filter/sort/paging. Có thể tách từng mutation hook khi module lớn.

## 42. Composable điều phối UI

```ts
// src/composables/useCompany.ts
import { computed, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { createCompanyDraft } from '@/models/company.model'
import type { CompanyDto, CompanyForm, CompanyListParams } from '@/models/company.model'
import { useCompanyListQuery, useCompanyMutations } from '@/queries/company.query'

export function useCompany() {
    const keywordInput = ref('')
    const params = ref<CompanyListParams>({ keyword: '', page: 1, pageSize: 20 })
    const isFormOpen = ref(false)
    const selectedId = ref<number | null>(null)
    const draft = ref<CompanyForm>(createCompanyDraft())
    const listQuery = useCompanyListQuery(params)
    const mutations = useCompanyMutations()

    const companies = computed(() => listQuery.data.value?.items ?? [])
    const total = computed(() => listQuery.data.value?.total ?? 0)
    const isSubmitting = computed(() =>
        mutations.create.isPending.value || mutations.update.isPending.value
    )
    const isActionPending = computed(() =>
        isSubmitting.value || mutations.remove.isPending.value ||
        mutations.updateStatus.isPending.value
    )

    function search() {
        params.value = { ...params.value, keyword: keywordInput.value.trim(), page: 1 }
    }

    function changePage(page: number) {
        params.value = { ...params.value, page }
    }

    function changePageSize(pageSize: number) {
        params.value = { ...params.value, pageSize, page: 1 }
    }

    watch([total, () => listQuery.isSuccess.value, () => listQuery.isFetching.value],
        ([count, success, fetching]) => {
            if (!success || fetching) return
            const lastPage = Math.max(1, Math.ceil(count / params.value.pageSize))
            if (params.value.page > lastPage) changePage(lastPage)
        }
    )

    function openCreate() {
        if (isActionPending.value) return
        selectedId.value = null
        draft.value = createCompanyDraft()
        isFormOpen.value = true
    }

    function openEdit(row: CompanyDto) {
        if (isActionPending.value) return
        selectedId.value = row.id
        draft.value = createCompanyDraft(row)
        isFormOpen.value = true
    }

    async function save(model: CompanyForm) {
        if (isSubmitting.value) return
        try {
            if (selectedId.value === null) {
                await mutations.create.mutateAsync(model)
            } else {
                await mutations.update.mutateAsync({ id: selectedId.value, model })
            }
            isFormOpen.value = false
            ElMessage.success('Lưu thành công')
        } catch {
            ElMessage.error('Không thể lưu dữ liệu. Vui lòng thử lại.')
        }
    }

    async function remove(row: CompanyDto) {
        if (isActionPending.value) return
        try {
            await ElMessageBox.confirm(`Xóa công ty ${row.name}?`, 'Xác nhận', {
                type: 'warning', distinguishCancelAndClose: true
            })
        } catch {
            return
        }
        if (isActionPending.value) return
        try {
            await mutations.remove.mutateAsync(row.id)
            ElMessage.success('Xóa thành công')
        } catch {
            ElMessage.error('Không thể xóa dữ liệu')
        }
    }

    async function changeStatus(row: CompanyDto) {
        if (isActionPending.value) return
        try {
            await mutations.updateStatus.mutateAsync({ id: row.id, isActive: !row.isActive })
            ElMessage.success('Cập nhật trạng thái thành công')
        } catch {
            ElMessage.error('Không thể cập nhật trạng thái')
        }
    }

    return {
        keywordInput, params, isFormOpen, selectedId, draft,
        companies, total, isSubmitting, isActionPending, listQuery,
        search, changePage, changePageSize, openCreate, openEdit, save, remove, changeStatus
    }
}
```

Mẫu edit lấy từ row vì DTO list giả định đủ field. Nếu list rút gọn, dùng detail query với ID và chỉ mở form khi dữ liệu đúng ID đã sẵn sàng. Mẫu dùng fallback lỗi đơn giản; source thật nên dùng error helper/I18n đã có. Với thao tác confirm liên tiếp, dự án cần khóa cả thời gian dialog xác nhận nếu cho phép nhiều trigger. `watch` paging chỉ sửa page sau query thành công và đã ngừng fetch.

## 43. Component form

```vue
<!-- src/views/company/components/CompanyForm.vue -->
<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { CompanyForm } from '@/models/company.model'

const props = defineProps<{ initialValue: CompanyForm; submitting: boolean }>()
const emit = defineEmits<{ save: [model: CompanyForm]; cancel: [] }>()
const formRef = ref<FormInstance>()
const isValidating = ref(false)
const model = reactive<CompanyForm>({ ...props.initialValue })

const rules: FormRules<CompanyForm> = {
    code: [{ required: true, whitespace: true, message: 'Nhập mã công ty', trigger: 'blur' }],
    name: [{ required: true, whitespace: true, message: 'Nhập tên công ty', trigger: 'blur' }]
}

async function submit() {
    if (!formRef.value || props.submitting || isValidating.value) return
    isValidating.value = true
    try {
        const valid = await formRef.value.validate().catch(() => false)
        if (!valid) return
        emit('save', { code: model.code.trim(), name: model.name.trim(), isActive: model.isActive })
    } finally {
        isValidating.value = false
    }
}
</script>

<template>
    <el-form ref="formRef" :model="model" :rules="rules" label-position="top"
        :disabled="submitting" @submit.prevent="submit">
        <el-form-item label="Mã công ty" prop="code">
            <el-input v-model="model.code" maxlength="50" />
        </el-form-item>
        <el-form-item label="Tên công ty" prop="name">
            <el-input v-model="model.name" maxlength="200" />
        </el-form-item>
        <el-form-item label="Hoạt động" prop="isActive">
            <el-switch v-model="model.isActive" />
        </el-form-item>
        <div class="flex justify-end gap-2">
            <el-button :disabled="submitting" @click="emit('cancel')">Hủy</el-button>
            <el-button type="primary" native-type="submit" :loading="submitting || isValidating">
                Lưu
            </el-button>
        </div>
    </el-form>
</template>
```

Form draft copy là shallow vì các field đều primitive. Với object/array lồng, map sâu có chủ đích. Maxlength minh họa, lấy theo contract thật. Form được mount mới mỗi lần mở trong page dưới đây; nếu reuse instance, phải có cơ chế reset model/validation đúng lúc, không watch deep prop ghi đè thao tác người dùng.

## 44. Page hoàn chỉnh

```vue
<!-- src/views/company/CompanyList.vue -->
<script setup lang="ts">
import CompanyForm from './components/CompanyForm.vue'
import { useCompany } from '@/composables/useCompany'

const {
    keywordInput, params, isFormOpen, selectedId, draft,
    companies, total, isSubmitting, isActionPending, listQuery,
    search, changePage, changePageSize, openCreate, openEdit, save, remove, changeStatus
} = useCompany()
const { isLoading, isError, isFetching, refetch } = listQuery
</script>

<template>
    <section class="space-y-4">
        <header class="flex flex-wrap items-center justify-between gap-3">
            <h1 class="text-xl font-semibold">Quản lý công ty</h1>
            <el-button type="primary" :disabled="isActionPending" @click="openCreate">
                Thêm công ty
            </el-button>
        </header>
        <form class="flex flex-wrap items-center gap-2" @submit.prevent="search">
            <el-input v-model="keywordInput" placeholder="Tìm kiếm" clearable style="max-width: 320px" />
            <el-button native-type="submit">Tìm kiếm</el-button>
        </form>
        <el-alert v-if="isError" type="error" title="Không thể tải dữ liệu" :closable="false" />
        <el-button v-if="isError" :disabled="isFetching" @click="refetch()">Thử lại</el-button>
        <el-table v-loading="isLoading" :data="companies" row-key="id" border>
            <el-table-column prop="code" label="Mã" min-width="120" />
            <el-table-column prop="name" label="Tên công ty" min-width="240" show-overflow-tooltip />
            <el-table-column label="Trạng thái" width="140">
                <template #default="{ row }">
                    <el-tag :type="row.isActive ? 'success' : 'info'">
                        {{ row.isActive ? 'Hoạt động' : 'Tạm ngưng' }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column label="Thao tác" width="250">
                <template #default="{ row }">
                    <el-button link type="primary" :disabled="isActionPending" @click="openEdit(row)">Sửa</el-button>
                    <el-button link :disabled="isActionPending" @click="changeStatus(row)">Đổi trạng thái</el-button>
                    <el-button link type="danger" :disabled="isActionPending" @click="remove(row)">Xóa</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination :current-page="params.page" :page-size="params.pageSize" :total="total"
            :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next"
            @current-change="changePage" @size-change="changePageSize" />
        <el-dialog v-model="isFormOpen" :title="selectedId === null ? 'Thêm công ty' : 'Sửa công ty'"
            :close-on-click-modal="!isSubmitting" :close-on-press-escape="!isSubmitting"
            :show-close="!isSubmitting" destroy-on-close>
            <CompanyForm v-if="isFormOpen" :initial-value="draft" :submitting="isSubmitting"
                @save="save" @cancel="isFormOpen = false" />
        </el-dialog>
    </section>
</template>
```

Luồng đọc: View → useCompany → list query → service → Axios → API → cache → computed → Table. Luồng lưu: Form validate → emit → composable mutation → service → API → invalidate → Table tự cập nhật. Trong source thật phải bổ sung permission từng action, locale, empty state theo thiết kế, error mapping và kiểm tra conflict/concurrency theo Backend. Code mẫu chưa được chạy trên repository; không coi đây là project hoàn chỉnh có thể deploy độc lập.

# PHẦN XII — RENDER LIST, TABLE VÀ PHÂN TRANG

## 45. Chọn bảng

Element Plus `el-table` là lựa chọn chuẩn cho table nghiệp vụ; bảng HTML thuần vẫn hợp lệ với bảng tĩnh nhỏ. Không thêm DataTables/jQuery chỉ vì source MVC từng dùng. `el-table-v2` chỉ khi có nhu cầu virtualize và đã rà hạn chế tính năng. Không lấy toàn bộ hàng nghìn row để phân trang client nếu API có server paging.

## 46. Render khai báo

Dùng `:data`, column prop, scoped slot, `v-for` và `:key` ổn định; không nối HTML string. `computed` tạo view data khi cần. Text dài dùng tooltip/truncate có cách xem đầy đủ và accessible; không cắt dữ liệu nguồn. Badge trạng thái chỉ dùng cho workflow; tên công ty, loại xe, số lượng là dữ liệu thường.

## 47. Sorting/selection

Server sorting dùng `sortable="custom"` và `sort-change`; map tên cột UI sang allowlist field API. Không truyền arbitrary column vào SQL. Selection dùng ID ổn định, xác định rõ giữ selection xuyên page hay reset; bulk action phải gửi ID có quyền, Backend kiểm tra từng bản ghi. Không dùng index làm ID.

## 48. Paging, export và empty state

Reset page khi filter thay đổi; thay pageSize cũng reset. Không gọi đồng thời `refetch` nếu reactive key đã đổi. Empty khác error/loading; hiển thị đúng trạng thái. Export cần chỉ rõ phạm vi: page đang xem, selection hoặc tất cả dữ liệu theo filter. Nếu tất cả, dùng API export hoặc query riêng có giới hạn; không tăng pageSize vô hạn. Với hàng nhiều cột, cho scroll ngang trong vùng table, không làm toàn trang tràn ngang; cân nhắc fixed columns theo nhu cầu.

# PHẦN XIII — DIALOG, DRAWER VÀ MULTI-ROW

## 49. Dialog chung

Ưu tiên `el-dialog` hoặc wrapper có sẵn. `v-model` quản lý mở/đóng; form sở hữu draft, cha sở hữu workflow save. Nếu form chưa lưu và có thay đổi đáng kể, xác nhận trước khi đóng (bao gồm ESC, backdrop và nút Cancel theo thiết kế). Không dựa vào `before-close` cho mọi đường đóng: nút footer gọi handler riêng. Disable close trong lúc submit nếu nghiệp vụ yêu cầu. Không dùng jQuery append modal HTML.

## 50. Select trong dialog

Remote search dùng debounce và query/cancellation, options map đúng ID/label. Nếu API chỉ trả options đã lọc, giữ option của giá trị hiện tại khi edit để không mất nhãn. Dùng `clearable` chỉ khi contract cho phép null. Với dropdown teleport, kiểm tra z-index/overflow và class cho popup; không override toàn bộ `.el-popper` vì một màn lỗi.

## 51. Maxlength và input number

Dùng `maxlength`, validation rules và thông báo phù hợp với giới hạn server. `el-input-number` chỉ phù hợp giá trị số, không dùng cho mã/số điện thoại. Kiểm tra NaN/undefined khi clear. Decimal precision theo nghiệp vụ; min/max UI không thay server validation.

## 52. Drawer / master-detail

Khi panel chứa chart/map/editor, đợi container hiển thị và gọi resize/invalidateSize khi cần. Khi selection đổi, detail query key phải đổi. Không reset toàn bộ filter khi đóng panel. Nếu route chứa detail ID, deep link và back navigation phải nhất quán.

## 53. Multi-row form

Mỗi dòng draft có `clientKey` ổn định, tách khỏi ID Backend. Validation path theo index hiện tại (`items.0.name`); khi xóa/sắp xếp dòng, cập nhật validation state phù hợp. Payload loại `clientKey` và field UI. Phân biệt thêm/sửa/xóa dòng theo contract bulk; Backend quyết định transaction và partial failure. Không tự báo thành công toàn bộ nếu API trả lỗi một phần.

# PHẦN XIV — DATEPICKER VÀ NGÀY GIỜ

## 54. Datepicker

```vue
<el-date-picker v-model="testDate" type="date" format="DD/MM/YYYY"
    value-format="YYYY-MM-DD" placeholder="Chọn ngày" />
```

Giá trị date-only không phải UTC instant. Giữ `YYYY-MM-DD` nếu API là DateOnly, không convert `new Date(date).toISOString()` rồi làm lệch ngày. Ràng buộc required/null theo contract. Range chỉ dùng khi nghiệp vụ thật sự là khoảng thời gian; xác định inclusive/exclusive boundary ở Backend.

## 55. Datetime và timezone

Instant lưu/truyền ISO 8601 có offset hoặc UTC theo API; UI format timezone nghiệp vụ hoặc người dùng được chỉ định. Không ghép `Z` vào chuỗi local để giả UTC. Datepicker datetime không tự xác định timezone của Backend. Kiểm tra midnight, đổi múi giờ, DST nếu hệ thống đa quốc gia. Dùng `Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', ... })` khi quy định nghiệp vụ là giờ Việt Nam, không áp mặc định cho mọi dự án.

# PHẦN XV — EVENT BINDING, DOM VÀ LIFECYCLE

## 56. Vue event

Dùng `@click`, `@submit.prevent`, `v-model`, `defineEmits`; không dùng inline onclick HTML hoặc document-ready. Emit sự kiện nghiệp vụ có kiểu, không truyền DOM element khi chỉ cần ID. Không đăng ký document listener mỗi lần render.

## 57. Modifiers và keyboard

`.prevent` ngăn default khi cần, `.stop` chỉ khi có nested interaction thực sự; không stop propagation toàn trang. Form submit phải hỗ trợ Enter. Button không submit khai đúng native type. Dùng button/link semantic thay div click; giữ focus, label, aria và keyboard.

## 58. Template refs và lifecycle

`onMounted` cho widget cần DOM, `nextTick` khi chờ update DOM, `onBeforeUnmount`/`onScopeDispose` cho cleanup. `watch` async cần cleanup/cancel request cũ, không cho kết quả cũ ghi đè mới. Với KeepAlive, cân nhắc onActivated/onDeactivated để pause/resume tài nguyên. Không đăng ký lifecycle sau await ngoài phạm vi setup hợp lệ. Dùng `shallowRef` cho instance editor/map/chart nếu cần reactive reference, tránh deep proxy.

# PHẦN XVI — ELEMENT PLUS, TAILWIND CSS VÀ SCSS

## 59. Thứ tự ưu tiên UI

1. Component/design system hiện có.
2. Element Plus component và public props/slots/theme variables.
3. Tailwind layout, spacing, responsive, typography.
4. Scoped SCSS cho style đặc thù.
5. Global override chỉ khi có chủ đích và test toàn hệ thống.

Không trộn Bootstrap hoặc thêm UI library thứ hai ngoài task. Không viết custom select/dialog/table nếu thư viện hiện có đáp ứng đúng yêu cầu. Không dùng `!important` hàng loạt.

## 60. Tailwind CSS theo phiên bản

**Tailwind v3:** kiểm tra `tailwind.config.*`, content paths, PostCSS và các directive `@tailwind base/components/utilities`. **Tailwind v4:** có thể dùng `@tailwindcss/vite` và stylesheet CSS riêng với `@import "tailwindcss"`; dùng CSS-first configuration như `@theme` nếu project đã chọn. Không đưa pipeline Tailwind v4 vào SCSS theo giả định Sass được hỗ trợ. Tách file Tailwind CSS và SCSS theme; thứ tự import theo source. Rà Preflight/reset ảnh hưởng Element Plus, không tắt toàn bộ reset mà chưa kiểm tra.

```css
/* Ví dụ stylesheet Tailwind v4 riêng, không đặt vào .scss */
@import "tailwindcss";
@theme {
    --color-brand: #15803d;
}
```

Không tạo dynamic class `bg-${color}-500` nếu scanner không nhìn thấy tên hoàn chỉnh; dùng map các class tĩnh hoặc CSS variables hợp lệ. Không tự nâng major Tailwind chỉ để có cú pháp mới.

## 61. SCSS và theme

```scss
/* Theme minh họa; scope theo hệ thống thực tế */
:root {
    --app-brand-color: #15803d;
    --el-color-primary: var(--app-brand-color);
}

.company-toolbar {
    min-width: 0;
    &__search {
        max-width: 20rem;
    }
}
```

Nếu đổi palette Element Plus, đồng bộ các biến light/dark/hover/disabled theo theme hoặc cơ chế Sass chính thức thay vì chỉ đổi primary rồi bỏ màu trạng thái khác. Ưu tiên Sass `@use`/`@forward` cho source mới nếu compatible. Không nesting quá sâu; `:deep()` chỉ khi cần chạm nội bộ component, giới hạn dưới class domain. Teleported dialog/popover không nhất thiết nằm trong DOM scope cha; dùng public class option và CSS có namespace.

## 62. Responsive, accessibility, icons

Dùng flex/grid, `min-w-0`, `overflow-x-auto`, breakpoint theo layout thật. Test mobile/tablet/desktop, zoom và keyboard. Icon button phải có accessible label, tooltip không thay label. Màu không phải tín hiệu trạng thái duy nhất. Không hardcode màu badge trùng lặp; dùng mapping chung. Khi dùng auto-import Element Plus/icon, rà config và generated types; không trộn import ngẫu nhiên.

# PHẦN XVII — LAYOUT, PLUGIN, ASSET VÀ REALTIME

## 63. Layout gốc

`App.vue` chứa router outlet/provider, layout phụ trách navigation/sidebar/header. Dùng `el-config-provider` để đồng bộ locale/theme nếu source đã chọn. Không mount lại toàn bộ application chỉ vì đổi ngôn ngữ. Route lazy load, layout tách khỏi nghiệp vụ. Nếu dùng KeepAlive, xác định rõ màn nào giữ state và khi nào reset.

## 64. Global CSS

Global CSS chỉ reset, tokens, typography, theme, reusable rules. Module-specific style nằm tại component hoặc file domain. Không import global style từ nhiều page gây side effect thứ tự. Không sửa vendor compiled CSS.

## 65. Plugin bootstrap

Chỉ một Pinia, Router, I18n, QueryClient trên mỗi SPA instance. Module export singleton chỉ khi thật sự application-level và không giữ dữ liệu user sau logout. Khởi tạo auth trước các request cần quyền. Tránh circular dependency `http → authStore → authService → http` bằng tách auth context/handler hoặc inject dependency theo kiến trúc hiện có.

## 66. Asset và page-specific library

`src/assets` qua Vite để hash URL; `public` khi cần URL cố định. Dùng `import` hoặc `new URL(..., import.meta.url)` cho asset phù hợp. Không hardcode `/` nếu deploy subpath; phối hợp Vite base, Router history và web server. Lazy load editor/chart/map nếu chỉ vài trang dùng; import CSS cần thiết đúng một lần theo pattern.

## 67. Validation dùng chung

Form rules theo domain; helper chỉ chứa logic validation thực sự dùng chung. Không cho global rule biến mọi field thành required. I18n message cập nhật khi locale đổi (computed/rules tạo lại theo nhu cầu); không để rule string tiếng Việt cố định trong app đa ngôn ngữ. Backend validation errors map đúng prop và không lộ stack trace.

## 68. Realtime — SignalR và SSE

### 68.1. Chọn transport đúng mục đích

SignalR giao tiếp hai chiều qua Hub, có thể dùng WebSocket/SSE/Long Polling làm transport. SSE độc lập (`EventSource`) chỉ server → client; client gửi dữ liệu qua HTTP riêng. SignalR phù hợp chat, nhóm subscription; SSE phù hợp progress job, event stream. Cả hai dùng được cho notification/GPS theo Backend đã triển khai. Không bật hai kết nối trùng event vô lý.

### 68.2. SignalR connection lifecycle

```ts
// src/realtime/chat.connection.ts — factory, tạo tại manager chứ không tạo mỗi component
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr'

export function createChatConnection(getToken: () => string | Promise<string>) {
    return new HubConnectionBuilder()
        .withUrl(import.meta.env.VITE_SIGNALR_URL, { accessTokenFactory: getToken })
        .withAutomaticReconnect()
        .configureLogging(LogLevel.Warning)
        .build()
}
```

Mẫu dùng Bearer token; cookie auth có cách khác. Manager chịu trách nhiệm tạo một connection cho scope cần thiết, quản lý trạng thái disconnected/connecting/connected/reconnecting; chống `start()` đồng thời bằng promise lock; đăng ký event handler trước start, chỉ một lần. `withAutomaticReconnect()` không retry start lần đầu; dùng retry có backoff, giới hạn và hủy khi logout. Sau reconnect, xác nhận lại group/subscription nếu Backend yêu cầu và tải dữ liệu bị bỏ lỡ. Hủy listener với cùng function reference (`connection.off(event, handler)`), không `off(event)` nếu nhiều consumer dùng chung. Stop khi logout/đổi scope, không để reconnect sống lại sau logout. Log không chứa token hoặc nội dung nhạy cảm.

### 68.3. SSE lifecycle và validation

```ts
// src/realtime/import-progress.ts — một stream theo job, nếu API dùng cookie cùng origin
interface ImportProgress {
    jobId: string
    percent: number
}

function isImportProgress(value: unknown): value is ImportProgress {
    if (typeof value !== 'object' || value === null) return false
    const event = value as Record<string, unknown>
    return typeof event.jobId === 'string' &&
        typeof event.percent === 'number' && Number.isFinite(event.percent) &&
        event.percent >= 0 && event.percent <= 100
}

export function subscribeImportProgress(jobId: string, onProgress: (data: ImportProgress) => void) {
    const url = new URL(import.meta.env.VITE_SSE_URL, window.location.origin)
    url.searchParams.set('jobId', jobId)
    const source = new EventSource(url)
    const handleProgress = (event: MessageEvent<string>) => {
        try {
            const data: unknown = JSON.parse(event.data)
            if (isImportProgress(data) && data.jobId === jobId) onProgress(data)
        } catch {
            // Event không đúng contract: bỏ qua và ghi diagnostic an toàn nếu cần.
        }
    }
    source.addEventListener('ImportProgress', handleProgress)
    return () => {
        source.removeEventListener('ImportProgress', handleProgress)
        source.close()
    }
}
```

Endpoint/event name giả định. EventSource native không hỗ trợ custom Authorization header; dùng cookie và CORS/credentials hợp lệ hoặc streaming client đã duyệt. Không nhét token dài hạn vào URL. Browser tự reconnect; không tạo vòng lặp EventSource mới trong `onerror` trong khi instance cũ đang retry. Nếu job hoàn thành/thất bại, đóng stream và refresh result qua API. Backend phải authorize jobId. Last-Event-ID chỉ hỗ trợ phục hồi khi server thực hiện replay; không giả định không mất event.

### 68.4. Đồng bộ cache

Ưu tiên invalidate đúng domain khi event là notification thay đổi. Với chat message, nếu event đủ dữ liệu có thể `setQueryData` bất biến, dedupe theo message ID, đúng conversation; infinite query phải giữ `pages` và `pageParams`. Với event đến sai thứ tự, dùng sequence/version theo contract; không lấy timestamp client làm quyền quyết định. Reconnect phải resync snapshot. GPS tần suất cao không invalidate toàn bộ list mỗi điểm; cập nhật marker/store realtime riêng theo vehicle ID, throttle/batch render và định kỳ đối chiếu snapshot. Không lưu GPS nhạy cảm vào persisted state. Không đăng ký nhiều listener giống nhau khi route mount lại.

# PHẦN XVIII — REPORT, DASHBOARD, ECHARTS VÀ LEAFLET

## 69. Aggregate report là ngoại lệ có chủ đích

Không áp máy móc một màn = một composable/service lớn. Dashboard có nhiều nguồn dữ liệu độc lập được chia query theo KPI/chart/table. Filter chung ở page hoặc composable; mỗi query có key đúng filter. Không tải toàn DB về client để tính báo cáo authoritative. Backend chịu trách nhiệm aggregate, precision và scope; FE format, visualize và tính derived metrics đã quy định. Chỉ query khi tab cần nếu dữ liệu tốn kém; không biến dashboard thành chuỗi request tuần tự không cần thiết.

## 70. ECharts

```vue
<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const props = defineProps<{ option: EChartsOption }>()
const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | undefined
let observer: ResizeObserver | undefined

onMounted(() => {
    if (!chartRef.value) return
    chart = echarts.init(chartRef.value)
    chart.setOption(props.option)
    observer = new ResizeObserver(() => chart?.resize())
    observer.observe(chartRef.value)
})

watch(() => props.option, (option) => {
    chart?.setOption(option, { notMerge: true })
})

onBeforeUnmount(() => {
    observer?.disconnect()
    chart?.dispose()
})
</script>
<template>
    <div ref="chartRef" class="h-[350px] w-full" />
</template>
```

Parent thay option object khi data đổi; không mutate nested option rồi kỳ vọng shallow watch nhận. `notMerge: true` phù hợp khi thay toàn cấu hình; với cập nhật tần suất cao dùng stable series IDs/merge phù hợp để giữ zoom/interaction. Nếu dùng modular import từ `echarts/core`, đăng ký chart/component/renderer đúng nhu cầu. Không init ở container chưa có kích thước, gọi resize khi mở tab/dialog. Tooltip HTML phải escape dữ liệu người dùng hoặc dùng richText. Dispose khi unmount; off handler nếu đăng ký. Không lưu chart instance vào Pinia.

## 71. Leaflet và GPS tracking

```ts
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ref, onMounted, onBeforeUnmount } from 'vue'

const mapRef = ref<HTMLDivElement | null>(null)
let map: L.Map | undefined
let marker: L.Marker | undefined

onMounted(() => {
    if (!mapRef.value) return
    map = L.map(mapRef.value).setView([10.95, 106.82], 13)
    L.tileLayer(import.meta.env.VITE_TILE_URL, {
        attribution: import.meta.env.VITE_TILE_ATTRIBUTION
    }).addTo(map)
    marker = L.marker([10.95, 106.82]).addTo(map)
})

function updatePosition(latitude: number, longitude: number) {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return
    marker?.setLatLng([latitude, longitude])
}

onBeforeUnmount(() => {
    map?.remove()
    map = undefined
    marker = undefined
})
```

Tile URL/attribution phải là nhà cung cấp hợp lệ, đúng quota/licensing. Leaflet LatLng dùng `[lat,lng]`; GeoJSON coordinates dùng `[lng,lat]`. Không đảo tọa độ. Leaflet không phải routing engine/geocoder; route theo đường bộ cần provider như OSRM/Goong nếu source dùng. Không gọi routing API mỗi GPS event. Dùng `setLatLng`, polyline update hoặc layer group theo ID; không init map lại. Khi dialog mở, `invalidateSize()` sau layout ổn định. Popup tạo DOM với `textContent` cho dữ liệu không tin cậy, không ghép HTML thô. Backend xác nhận GPS, timestamp/sequence, quyền truy cập và quãng đường nghiệp vụ. Xử lý out-of-order, duplicate, GPS jitter, mất kết nối theo contract. GPS lịch sử không tự suy diễn từ tuyến đường dự kiến.

# PHẦN XIX — THƯ VIỆN, WANGEDITOR VÀ SHEETJS

## 72. Trước khi cài dependency

Đọc manifest/lockfile, tìm package tương đương đã có, kiểm tra compatibility Vue/Vite/TypeScript, license, maintenance, advisory, bundle size. Không cài latest tự động để sửa lỗi nhỏ. Không tự đổi npm/pnpm/yarn. Không sửa vendor. Chỉ thêm type definitions nếu package chưa cung cấp type và tương thích version. Không disable lint/strict toàn hệ thống vì thiếu type một package.

## 73. wangEditor — rich text

```vue
<script setup lang="ts">
import '@wangeditor/editor/dist/css/style.css'
import { shallowRef, onBeforeUnmount } from 'vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import type { IDomEditor, IEditorConfig } from '@wangeditor/editor'

const content = defineModel<string>({ required: true })
const editorRef = shallowRef<IDomEditor>()
const editorConfig: Partial<IEditorConfig> = { placeholder: 'Nhập nội dung...' }

function handleCreated(editor: IDomEditor) {
    editorRef.value = editor
}

onBeforeUnmount(() => {
    editorRef.value?.destroy()
})
</script>
<template>
    <div class="border">
        <Toolbar :editor="editorRef" mode="default" />
        <Editor v-model="content" :default-config="editorConfig" mode="default"
            style="height: 300px; overflow-y: hidden" @on-created="handleCreated" />
    </div>
</template>
```

Ví dụ API wangEditor v5 với Vue adapter tương thích, `defineModel` cần Vue 3.4+. Kiểm tra version thật; nếu Vue cũ dùng prop/emit. Upload image qua service/backend có xác thực, kiểm tra MIME/dung lượng/extension phía server; không lưu base64 ảnh lớn mặc định. HTML cần sanitize theo allowlist ở boundary phù hợp trước `v-html` (và server trước lưu/phục vụ nếu cần). Không dùng regex tự viết để sanitize. Không coi nội dung `<p><br></p>` là có dữ liệu hợp lệ; dùng API editor hoặc quy tắc validate nội dung. Chỉ lưu draft nếu yêu cầu có chính sách dữ liệu rõ ràng; không persist editor instance. Khi unmount destroy đúng một lần.

## 74. SheetJS — Excel import/export và asset build

### 74.1. Import

```ts
import * as XLSX from 'xlsx'

export async function readFirstSheet(file: File): Promise<unknown[][]> {
    // Giới hạn minh họa, thay bằng chính sách thực tế.
    if (file.size > 10 * 1024 * 1024) throw new Error('File vượt giới hạn')
    const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' })
    const sheetName = workbook.SheetNames[0]
    if (!sheetName) throw new Error('Workbook không có sheet')
    const worksheet = workbook.Sheets[sheetName]
    if (!worksheet) throw new Error('Không đọc được sheet')
    return XLSX.utils.sheet_to_json<unknown[]>(worksheet, { header: 1, defval: null })
}
```

Luồng: chọn file → giới hạn kích thước/row/sheet → parse → map header theo schema → validate từng cell và dòng → preview lỗi kèm số dòng Excel → submit dữ liệu hợp lệ hoặc toàn bộ theo contract → backend validate/transaction → report kết quả. `sheet_to_json<T>` không validate T. Đặc biệt số 0 đầu: nếu Excel đã lưu mã dạng number thì không tự khôi phục số 0 không có trong dữ liệu/format; yêu cầu template text hoặc mapping theo quy tắc được xác nhận. Xử lý date serial, hệ ngày 1900/1904, locale decimal theo file, không tự đổi timezone. Kiểm tra duplicate trong file và database. File nén nhỏ có thể bung lớn; giới hạn tài nguyên và chuyển file lớn sang worker/backend. Không chạy macro hoặc tin công thức như dữ liệu chính thức. Kiểm tra nguồn/version `xlsx` theo SheetJS chính thức; registry npm có thể không phải bản CE mới nhất.

### 74.2. Export

```ts
import * as XLSX from 'xlsx'
import type { CompanyDto } from '@/models/company.model'

export function exportCompanies(companies: CompanyDto[]) {
    const rows = companies.map((company) => ({
        'Mã công ty': company.code,
        'Tên công ty': company.name,
        'Trạng thái': company.isActive ? 'Hoạt động' : 'Tạm ngưng'
    }))
    const sheet = XLSX.utils.json_to_sheet(rows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, sheet, 'Công ty')
    XLSX.writeFile(workbook, 'DanhSachCongTy.xlsx')
}
```

Export chỉ field được phép; không export token/internal fields. Excel string giữ type string; không tự tạo cell formula từ nội dung user. Nếu CSV, phòng formula injection ở các giá trị mở đầu `=`, `+`, `-`, `@` và control chars theo chính sách export; không phá number hợp lệ. Cột số giữ number khi cần tính toán; cột date theo định dạng agreed. Export toàn dataset lớn nên chạy backend job, có quyền và tiến độ SSE nếu cần. Asset build dùng Vite hash, không sửa dist.

# PHẦN XX — MODEL, SERVICE, QUERY, COMPOSABLE CHI TIẾT

## 75. Model

DTO phản ánh dữ liệu API, không chứa `isSelected`, `isEditing` nếu là UI-only. Request khác response; dùng `Pick`/`Omit` khi contract thực sự liên hệ chặt, tránh vô tình thêm field server-only khi DTO đổi. Nếu API snake_case/PascalCase, adapter map tường minh ở boundary; không thay toàn response recursively nếu chưa rà contract. JSON number không đảm bảo C# decimal/long precision.

## 76. Form draft và mapper

Factory tạo mặc định rõ ràng; ID null cho create chỉ khi local model thiết kế vậy; API sentinel khác thì map tại request. Không sửa props/query cache trực tiếp. `resetFields()` của Element Plus phục hồi initial values theo thời điểm mount, không mặc định là DTO mới nhất; nếu thay record phải khởi tạo draft và clear validation đúng lúc.

## 77. Service

Mỗi method có mục tiêu, endpoint và request rõ; typed response; hỗ trợ signal cho query dài. Không truyền raw Axios config tùy ý từ UI để làm mất ranh giới. Upload multipart/download blob thuộc service hoặc helper transport có sẵn. Không nuốt lỗi. Không tạo `BaseService<T>` chỉ để ép mọi domain cùng endpoint khi thực tế khác nhau.

## 78. Options/dropdown

Dùng query riêng cho lookup có thể cache; key chứa companyId/parent filter. Normalize `id`, `label` ở mapper hoặc select của Query nếu nhiều nơi cần shape đó. Không lấy toàn list nghiệp vụ chỉ để tạo options khi Backend có endpoint gọn. Khi parent đổi, reset selected child nếu không còn hợp lệ. Permission filter không thay backend authorization.

## 79. Composable so với Controller MVC

Composable không nhận HTTP request và không trả JsonResult/PartialView. Nó điều phối Vue reactive UI và lifecycle. Service chịu trách nhiệm gọi API; Query quản lý cache; Backend controller vẫn thuộc dự án Backend. Không tạo thư mục Controllers ở SPA để mô phỏng MVC. Nếu source thật có BFF, phải giữ nó bên server riêng, không đưa secret vào Vite.

## 80. Async và cancellation

QueryFn truyền signal, mutateAsync dùng try/catch. Không cập nhật state sau unmount hoặc route đổi nếu kết quả không còn phù hợp. Hủy request không đồng nghĩa server chắc chắn chưa ghi mutation; khi timeout sau POST cần đối chiếu trạng thái/idempotency thay vì tự retry. Promise rejection phải được xử lý; không dùng `void` để che lỗi chưa bắt. Batch import tránh hàng nghìn Promise song song.

# PHẦN XXI — PERMISSION VÀ BẢO MẬT

## 81. Authorization

Backend kiểm tra identity/permission/tenant/resource ownership ở mọi endpoint và Hub/SSE subscription. UI dùng quyền để ẩn/disable action; route guard không phải boundary an ninh. Không gửi field `createdBy`, `companyId` rồi tin là được quyền thay người khác; server xác định từ context/validate. Không hardcode bypass admin.

## 82. Permission string

Dùng constant/helper permission đang có. Tên quyền phải lấy từ API/permission catalog thực tế, không bịa từ tên nút. Khi thêm action mới phải có contract quyền. 403 khác 401; không logout người dùng chỉ vì một action thiếu quyền. Sau đổi role/tenant, refresh session/permissions và cache tương ứng.

## 83. CSRF, XSS, token và storage

Cookie auth cần CSRF cho state-changing request theo backend, SameSite/Secure/HttpOnly và CORS phù hợp. Bearer token không miễn XSS. Không persist secret/refresh token; storage có thể bị JS đọc. Không trust dữ liệu từ storage. Không log token, query string có token, thông tin định danh nhạy cảm. Với upload, backend kiểm tra MIME/size/path và quyền. Không cho user-controlled URL trở thành redirect hoặc endpoint tùy ý; validate allowlist origin/scheme.

## 84. Output safety

Vue interpolation escape text; HTML editor, ECharts tooltip formatter, Leaflet popup, file name, URL, Markdown rendering phải kiểm tra riêng. Không `v-html` với dữ liệu không sanitize. Không render raw API error/stack. CSP và security headers từ web server theo nhu cầu; không tắt CSP để chữa một thư viện. Không đưa secrets vào source map/client bundle. Nếu production source map cần observability, quản lý quyền và upload riêng.

# PHẦN XXII — META, I18N VÀ PWA

## 85. Meta gốc

`index.html` chứa charset, viewport, title mặc định và favicon. Trang quản trị không cần Nuxt SEO; Vue Router afterEach có thể cập nhật title từ meta/I18n. Không coi SPA client title là đảm bảo SEO public. Nếu yêu cầu SEO/SSR phát sinh, đó là quyết định kiến trúc mới, không tự chuyển sang Nuxt.

## 86. Trang nội bộ

Dùng xác thực thực sự cho nội dung nội bộ. `noindex`/robots.txt chỉ là chỉ dẫn crawler, không phải bảo mật. Không đưa data nhạy cảm vào HTML static hoặc public assets. Public routes như login/403/404 có layout riêng theo thiết kế.

## 87. Vue I18n và Element Plus locale

```ts
// src/locales/index.ts
import { createI18n } from 'vue-i18n'
import vi from './vi'
import en from './en'

export default createI18n({
    legacy: false,
    locale: 'vi',
    fallbackLocale: 'en',
    messages: { vi, en }
})
```

Locale folder export messages theo domain (`common.save`, `company.form.name`), hai ngôn ngữ đồng bộ key; không dùng câu tiếng Việt dài làm key. Dùng `useI18n()` tại setup; helper pure nhận locale/translator khi cần, không gọi composable tùy ý ngoài setup. Không ghép từng từ để dịch câu; dùng interpolation/pluralization. Đổi locale phải đồng bộ persisted preference, I18n global locale và `el-config-provider` locale (vi/en packages của Element Plus). Format ngày/số theo locale, timezone theo nghiệp vụ. Persist mã ngôn ngữ allowlist, không persist cả dictionary. Validation/notification sử dụng key; server error code map message nếu contract cho phép. Không dịch mã trạng thái hoặc field API khi gửi request.

## 88. PWA

Không nằm trong stack bắt buộc. Nếu project đã dùng service worker, rà cache policy, update và offline. Không cache API nhạy cảm theo mặc định; logout phải xóa cache thuộc user. Không thêm PWA/plugin tự động trong task feature. Browser SPA không tự có offline sync đáng tin cậy.

# PHẦN XXIII — CONFIG, SECRET, ENVIRONMENT VÀ DEPLOYMENT

## 89. Vite config và env

```ts
// vite.config.ts — baseline minh họa, bổ sung plugin theo source
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
    plugins: [vue()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: {
        proxy: {
            '/api': { target: 'http://localhost:5000', changeOrigin: true },
            '/hubs': { target: 'http://localhost:5000', changeOrigin: true, ws: true },
            '/events': { target: 'http://localhost:5000', changeOrigin: true }
        }
    }
})
```

Đường dẫn/port minh họa, proxy giữ prefix nếu Backend dùng prefix đó; rewrite chỉ khi contract yêu cầu. Vite dev proxy không chạy production. Đồng bộ `@/*` trong tsconfig. `.env.example` chỉ placeholder public:

```dotenv
VITE_API_BASE_URL=/api
VITE_SIGNALR_URL=/hubs/chat
VITE_SSE_URL=/events
VITE_TILE_URL=
VITE_TILE_ATTRIBUTION=
```

```ts
// src/vite-env.d.ts
/// <reference types="vite/client" />
interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string
    readonly VITE_SIGNALR_URL: string
    readonly VITE_SSE_URL: string
    readonly VITE_TILE_URL: string
    readonly VITE_TILE_ATTRIBUTION: string
}
interface ImportMeta { readonly env: ImportMetaEnv }
```

Khai type không xác minh env tồn tại; validate config bắt buộc lúc bootstrap. `VITE_*` là public, build-time, không secret. Không commit `.env.local` có thông tin nhạy cảm. Thay env trên VPS sau build không tự đổi bundle; nếu cần runtime config, thiết kế public config JSON có version/validation. Không đặt DB password/SSH key/token dài hạn trong bất kỳ asset nào.

## 90. Build, VPS và GitHub Actions

### 90.1. Build

Theo package manager/lockfile source. Với npm: `npm ci`, `npm run type-check`, `npm run lint`, `npm run lint:style`, `npm run format:check`, test nếu có, `npm run build`. `vite build` không thay thế type checking. `vite preview` để kiểm tra build local, không phải production server. SPA thường deploy `dist/` bằng Nginx; Node.js cần lúc build, không bắt buộc chạy PM2 cho static UI.

### 90.2. Nginx minh họa

```nginx
# map đặt trong http context
map $http_upgrade $connection_upgrade {
    default upgrade;
    '' close;
}
server {
    listen 80;
    server_name example.com;
    root /var/www/vue-app/current;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    location /hubs/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 120s;
    }
    location /events {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 120s;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    location /assets/ {
        try_files $uri =404;
        # Chỉ immutable khi toàn bộ asset tại đây có content hash.
    }
    location = /index.html {
        add_header Cache-Control "no-cache";
    }
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Đây là cấu hình minh họa HTTP nội bộ, chưa đủ production: thêm TLS/HTTPS, security headers, forwarded headers/trusted proxies, timeout phù hợp heartbeat, upload limits, log policy, exact API prefixes và auth. Không route API lỗi sang index.html. Giữ asset release cũ đủ lâu để tab đang mở không lỗi lazy chunk sau deploy. Khi chạy nhiều Backend SignalR instance, Backend phải có scale-out/sticky session theo transport/kiến trúc. Không bật CORS wildcard với credentials.

### 90.3. CI workflow mẫu (kiểm tra và build, chưa cấp quyền deploy)

```yaml
name: Frontend CI
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: '.nvmrc'
          cache: npm
      - run: npm ci
      - run: npm run type-check
      - run: npm run lint
      - run: npm run lint:style
      - run: npm run format:check
      - run: npm run build
      - uses: actions/upload-artifact@v4
        with:
          name: frontend-dist
          path: dist/
          if-no-files-found: error
```

Ví dụ giả định `.nvmrc`, npm lockfile và scripts tồn tại; version action minh họa, rà action được hỗ trợ và pin commit SHA theo chính sách security trước triển khai. Thêm bước test theo suite thật. Deploy job chỉ chạy khi CI thành công trên branch/environment được phép, không deploy từ PR không tin cậy. Dùng GitHub Environment/Secrets, SSH key quyền tối thiểu, known_hosts xác minh; không `StrictHostKeyChecking=no`, không lưu key vào artifact. Upload release thư mục mới, verify checksum/build, chuyển symlink atomic, smoke test, rollback release cũ nếu lỗi; giữ release history có giới hạn. Không `rm -rf` toàn root website hoặc ghi đè trực tiếp file production khi chưa có rollback. Không deploy thật nếu chưa có thông tin VPS và quyền rõ ràng.

# PHẦN XXIV — COMMENT, FORMAT VÀ CODE QUALITY

## 91. Comment

Comment giải thích lý do nghiệp vụ, contract bất thường, constraint, workaround có ticket. Không comment lại câu code rõ nghĩa. Tiếng Việt UTF-8 hoặc convention team. TODO phải có ngữ cảnh, không để dead code dài.

## 92. Không kể chuyện trong source

Không viết lịch sử hội thoại, nội dung task của AI, hoặc log debug chứa dữ liệu thật vào source. Không để mock/test credential trong production. Không tạo file backup `*.old` trong src.

## 93. Quy chuẩn trình bày

Theo Prettier/ESLint/Stylelint đang có. Nếu chưa có: đề xuất single quote, không semicolon, indent 4 trong mẫu, trailing comma theo formatter team; chỉ thống nhất sau khi duyệt config, không format toàn repo trong task nhỏ. Dùng explicit imports/type-only import; không unused variable; hạn chế non-null assertion. `vue-tsc` kiểm tra SFC; ESLint Vue + TypeScript kiểm tra logic, Prettier format, Stylelint kiểm tra CSS/SCSS với custom syntax Vue phù hợp. Không cấu hình rule format xung đột. Script minh họa:

```json
{
    "scripts": {
        "dev": "vite",
        "build": "vue-tsc --noEmit && vite build",
        "preview": "vite preview",
        "type-check": "vue-tsc --noEmit",
        "lint": "eslint .",
        "lint:style": "stylelint \"src/**/*.{vue,css,scss}\"",
        "format:check": "prettier --check src/",
        "format": "prettier --write src/"
    }
}
```

Nếu dùng TS project references, lệnh `vue-tsc -b` có thể phù hợp hơn; kiểm tra config thật. Stylelint cần config/custom syntax cho `.vue` và SCSS; glob không đủ để parse đúng. ESLint flat config cần plugin/TS parser tương thích, không copy config legacy không kiểm tra. Không dùng `--fix` toàn source nếu không yêu cầu. Không disable lint/type-check toàn file chỉ để qua build. Test đề xuất: pure mapper/validation, query key, component form, router guard, realtime cleanup, smoke production. Chỉ thêm Vitest/Playwright khi team chọn, không khẳng định đã cài.

# PHẦN XXV — LỖI THƯỜNG GẶP VÀ VÙNG CORE

## 94. Core mặc định không đụng

HTTP client, auth/refresh, permission guard, QueryClient defaults, persisted plugin, global theme, realtime manager, i18n bootstrap, Vite/TS/CI config. Feature chỉ thêm method/query/component đúng phạm vi. Nếu core bug, mô tả nguyên nhân, impact, test và rollback.

## 95. Lỗi kiến trúc

View gọi Axios ở mọi nơi → chuyển endpoint về service. Pinia lưu list trùng Query → chọn một nguồn sự thật. Composable chỉ proxy 1 dòng → bỏ tầng nếu không có trách nhiệm. Service gọi toast/router → chuyển về UI orchestration. Shared helper import domain ngược → tách dependency đúng chiều. Không mô phỏng MVC/SSR khi source là SPA.

## 96. Lỗi query/API

Key thiếu filter/tenant → cache sai; reactive ref mất khi destructuring → dùng computed/storeToRefs; HTTP 200 business failure → unwrap đúng contract; invalidate quá rộng → key factory theo domain; POST retry sau timeout → nguy cơ duplicate. SignalR update cache không dedupe → tin nhắn trùng; reconnect thiếu resync → thiếu dữ liệu. Cancellation không phải rollback server.

## 97. Lỗi dữ liệu

`||` làm mất false/0; number làm mất số 0 đầu; date-only convert UTC sai ngày; type assertion che JSON sai; list row edit mutate cache; default null/-1 tùy tiện. Sửa tại boundary và thêm test regression, không rải fallback che lỗi.

## 98. Lỗi UI/widget

Dialog không reset draft, select mất label, table overflow, chart container 0px, Leaflet marker nhảy do đảo tọa độ, map init nhiều lần, editor chưa destroy, listener trùng, watch vòng lặp. Kiểm tra lifecycle, key, data shape và container trước khi override CSS. Với Vue Router history reload 404, kiểm tra Nginx fallback thay vì đổi router tùy tiện.

## 99. Lỗi security/error

401 refresh loop, 403 logout sai, trust localStorage permission, token trong VITE env, v-html không sanitize, popup HTML không escape, SSE token URL, secret log. Không bypass backend auth để demo. Sửa core có đánh giá ảnh hưởng và test unauthorized.

## 100. Lỗi source/file

Mojibake, import case khác nhau chỉ lỗi Linux, generated file bị sửa tay, lockfile drift, TypeScript alias không khớp Vite, package version không compatible, lint format toàn repository. Rà git diff, build CI trên Linux, không claim test pass nếu chưa chạy.

# PHẦN XXVI — QUY TRÌNH TẠO MODULE MỚI

## 115. Xác định module gần nhất

Đọc sibling CRUD/report/realtime cùng loại, xác định cây thư mục, UI pattern, auth, data contract và các helper đang dùng. Ghi rõ phạm vi trước sửa.

## 116. Model

Đọc API contract; khai DTO/request/filter/form, nullable và enum đúng. Map draft/payload nếu khác shape. Không bịa fields hoặc response.

## 117. Service

Thêm methods vào service đúng domain, dùng HTTP instance hiện hữu; typed result, signal, payload và endpoint rõ. Kiểm tra business error nếu envelope.

## 118. Query

Tạo key list/detail, reactive filter, queryFn, enabled, mutations, invalidation. Xác định cache scope, staleTime/retry theo dữ liệu; không tự đổi defaults global.

## 119. Composable

Quản lý UI workflow khi cần, filter/paging/dialog/draft/selected ID; xử lý toast/confirm/submit; không duplicate query state. Tách flow phức tạp, giữ page nhỏ vừa đủ.

## 120. Component

Dùng Element Plus form/table/dialog hoặc common component thật; props/emits typed, validate, empty/loading/error, accessibility. Form draft độc lập. Nếu map/chart/editor, có cleanup.

## 121. View

Ghép layout, query/composable, route params, quyền action. Không gọi endpoint trực tiếp. Test CRUD và filter/paging. Dùng locale keys theo quy chuẩn.

## 122. CSS

Tailwind layout, Element Plus props/tokens, scoped SCSS khi cần. Kiểm tra responsive/overflow, không sửa theme global vì feature nhỏ.

## 123. Route và permission

Lazy route, typed meta, menu/breadcrumb/locale nếu cần. Quyền lấy theo catalog thật. Kiểm tra login/403/404, deep link, reload và Backend authorization.

## 124. Test luồng

Create/edit/delete/status, validation, API failure, 401/403, timeout, query cache, paging, locale, mobile, route back/reload. Nếu realtime: disconnect/reconnect, duplicate/out-of-order, logout. Nếu import/export: file sai, mã leading zero, ngày, partial failure. Chạy type-check/lint/stylelint/build theo source và ghi kết quả thật.

# PHẦN XXVII — QUY TRÌNH CHO AI KHI NHẬN TASK

## 125. Đọc source trước khi code

AI phải mở manifest, lockfile, cấu hình, module tương tự và file đích. Tìm references của helper, endpoint, event, permission. Không suy diễn từ handbook sang source chưa xem. Nếu thiếu contract thì nêu rõ và làm phần UI an toàn có thể thực hiện, không tự invent API production.

## 126. Không tự nâng cấp kiến trúc

Không migrate JS/TS, SPA/SSR, UI framework, Tailwind major, auth, package manager hoặc deployment ngoài task. Không tạo mới generic framework chỉ vì feature cần vài hàm. Không sửa Backend nếu task chỉ UI.

## 127. Patch nhỏ đúng tầng

Liệt kê file dự kiến ảnh hưởng; thêm feature theo convention hiện hữu. Không rename/reformat diện rộng. Nếu core bắt buộc sửa, chỉ rõ lý do và test regression. Không sửa file sinh tự động/vendor.

## 128. Xác minh contract trước khi dùng

Đọc service/Swagger/types, kiểm tra query key, payload, status, nullable, ID, permission và event. Không khẳng định helper tồn tại từ ví dụ handbook. Nếu version khác ví dụ, dùng API đúng version. Không dùng `any`/`@ts-ignore` để che lỗi do đoán contract.

## 129. Kiểm tra UI và thư viện

Tái sử dụng component/hook/utils đang có. Không tự thêm npm package nếu chưa có nhu cầu. Test visual/interaction khi môi trường cho phép. Giữ nguyên thông tin nghiệp vụ và nội dung không nằm trong task. Cleanup tài nguyên chart/map/editor/realtime.

## 130. Encoding và bàn giao

Đọc/ghi UTF-8, giữ newline/BOM, kiểm tra diff tiếng Việt. Báo file thay đổi, lý do, test đã chạy, test chưa chạy và blocker. Không báo build pass nếu chỉ đọc code. Không tự commit/push/deploy nếu chưa được yêu cầu. Không tiết lộ secrets khi tóm tắt log.

# PHẦN XXVIII — CHECKLIST TRƯỚC COMMIT

## 131. Checklist cốt lõi

- [ ] Task đúng scope, không đổi kiến trúc ngoài yêu cầu.
- [ ] DTO, params, payload, HTTP method, envelope và permission khớp contract.
- [ ] TypeScript strict; không any/assertion vô căn cứ; null/0/false đúng nghĩa.
- [ ] View/Composable/Query/Service/HTTP/Store đúng trách nhiệm.
- [ ] Query key đầy đủ, mutation invalidation, không cache trùng Pinia.
- [ ] Persist allowlist; logout/switch tenant clear dữ liệu và ngắt kết nối.
- [ ] Form validate, chống double submit, confirm/delete, lỗi giữ draft.
- [ ] Loading/error/empty/paging/route reload đúng.
- [ ] Responsive, table overflow, keyboard, locale, ngày/giờ và số format đúng.
- [ ] Realtime listener cleanup/reconnect/resync/dedupe; widget dispose.
- [ ] HTML/editor/popup/export an toàn; không secret trong bundle/log.
- [ ] UTF-8, import case, diff gọn, không sửa vendor/dist.
- [ ] Type-check, ESLint, Stylelint, Prettier check, test và build theo scripts thực tế.
- [ ] Ghi rõ kiểm tra chưa thực hiện; không deploy khi CI lỗi.

# PHẦN XXIX — QUICK REFERENCE

## 140–149. Chọn đúng tầng

| Khi cần | Tầng/file |
|---|---|
| 140. Lấy JSON/list/detail | Service + Query |
| 141. Mở form thêm/sửa | View/Composable + el-dialog + Form |
| 142. Mở panel detail | View/Composable + el-drawer + detail query |
| 143. Submit | Form validate → Mutation → Service |
| 144. Xóa | Confirm → delete mutation → invalidate |
| 145. Đổi trạng thái | Status mutation + permission |
| 146. Format/validate/error | Domain rule / existing utils |
| 147. Endpoint mới | service và model/query tương ứng |
| 148. UI mới | Element Plus + Vue component + Tailwind/SCSS |
| 149. Thư viện mới | Kiểm tra source, dependency, license, version |
| Realtime event | realtime manager → cache/consumer |
| Dashboard | report query + pure options + ECharts |
| GPS | Leaflet component + realtime/service |
| Rich text | wangEditor wrapper + sanitize/upload service |
| Excel | SheetJS utility/domain mapper + import/export API |
| Đa ngôn ngữ | locales + I18n + Element Plus locale |
| Cấu hình | Vite env + typed declaration + runtime validation |

## 150. Filter nullable

Không chọn = undefined/null theo API, không tự biến thành 0 hoặc -1. Khi filter là boolean, `false` là giá trị hợp lệ. Query key và params phải dùng cùng giá trị đã chuẩn hóa. Nếu Axios bỏ null/undefined khỏi query theo serialization mặc định mà Backend cần biểu diễn khác, cấu hình paramsSerializer hoặc map tường minh theo contract, không thay serializer global vì một endpoint.

## 151. Hiệu năng làm việc và runtime

Đọc đúng module, search heading/file, không scan/format toàn source không cần thiết. Lazy load routes/widget nặng, debounce search, cancel stale query, tránh deep watch toàn list, virtualize nếu đo được bottleneck. Không tối ưu sớm bằng wrapper/cache riêng. Dùng profiler/bundle analysis khi có vấn đề thực tế. AI bàn giao diff ngắn và test có bằng chứng.

## 152. Màu trạng thái workflow

| Ý nghĩa minh họa | Element Plus tag type |
|---|---|
| Hoàn thành / hoạt động | success |
| Đang xử lý / đang di chuyển | primary (nếu version hỗ trợ) hoặc style token đã duyệt |
| Chờ xử lý / cảnh báo | warning |
| Hủy / lỗi | danger hoặc info theo nghiệp vụ |
| Không hoạt động / trung tính | info |

Mapping thống nhất theo domain; không đổi nghĩa trạng thái chỉ vì màu. Có text/icon bên cạnh màu. Không coi màu là permission.

## 153. Không dùng badge cho mọi dữ liệu

Badge chỉ dùng trạng thái, phân loại thực sự cần nhận diện hoặc cảnh báo; tên công ty, địa chỉ, ngày, số lượng hiển thị text thông thường. Không làm dashboard rối bởi nhiều màu. Giữ design token chung và contrast phù hợp.

# PHẦN XXX — KẾT LUẬN KIẾN TRÚC

TypeScript định nghĩa contract và logic; Vue render giao diện; Element Plus cung cấp widget nghiệp vụ; Tailwind/SCSS xây dựng layout/theme; Router điều hướng; Composable điều phối; Vue Query quản lý server state; Service khai báo API; Axios vận chuyển HTTP; Pinia quản lý application state; SignalR/SSE truyền sự kiện; ECharts/Leaflet/wangEditor/SheetJS xử lý nghiệp vụ chuyên biệt; I18n quản lý bản dịch; Vite build; ESLint/Prettier/Stylelint và CI giữ chất lượng; VPS phục vụ ứng dụng. Backend là nguồn sự thật của dữ liệu, quyền và nghiệp vụ.

**Không ép tầng khi không có trách nhiệm. Không bỏ tầng khi làm mất ranh giới. Không tự phát minh contract. Không sửa core ngoài phạm vi.**

## Tài liệu đối chiếu và phạm vi

Nguồn sườn: handbook ASP.NET Core MVC do người dùng cung cấp và handbook Nuxt 4 đã xây dựng trước đó. Các tài liệu chính thức dưới đây là điểm tham chiếu cho những kiến thức công nghệ đã tổng hợp trong cuộc trao đổi trước; cần chọn đúng version của repository khi triển khai.

- Vue 3 và TypeScript: https://vuejs.org/guide/typescript/composition-api.html
- TypeScript: https://www.typescriptlang.org/docs/handbook/intro.html
- Vite: https://vite.dev/guide/ ; env: https://vite.dev/guide/env-and-mode.html
- Element Plus: https://element-plus.org/en-US/
- Tailwind CSS: https://tailwindcss.com/docs ; Sass: https://sass-lang.com/documentation/
- Vue Router: https://router.vuejs.org/ ; Pinia: https://pinia.vuejs.org/
- Persisted state (ví dụ plugin): https://prazdevs.github.io/pinia-plugin-persistedstate/
- Axios: https://axios-http.com/docs/intro
- TanStack Vue Query: https://tanstack.com/query/latest/docs/framework/vue/overview
- SignalR JS client: https://learn.microsoft.com/aspnet/core/signalr/javascript-client
- SSE: https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events
- ECharts: https://echarts.apache.org/handbook/en/ ; Leaflet: https://leafletjs.com/reference.html
- Vue I18n: https://vue-i18n.intlify.dev/
- wangEditor: https://www.wangeditor.com/en/ ; SheetJS: https://docs.sheetjs.com/
- ESLint: https://eslint.org/docs/latest/ ; Prettier: https://prettier.io/docs/ ; Stylelint: https://stylelint.io/
- GitHub Actions: https://docs.github.com/en/actions ; Nginx: https://nginx.org/en/docs/

**Trạng thái tài liệu:** quy chuẩn đề xuất v1.0; chưa đối chiếu repository Vue 3 TypeScript thực tế, chưa xác minh package versions/lockfile/API/auth/VPS, chưa chạy build hoặc test các snippet. Các ví dụ không phải project production đầy đủ. Khi có source, cần cập nhật handbook bằng pattern đã kiểm chứng và xác định phần nào là luật bắt buộc, phần nào là convention hiện hành.
