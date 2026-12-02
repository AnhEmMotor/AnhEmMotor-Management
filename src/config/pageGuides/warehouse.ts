import type { PageGuideConfig } from './types';

export const warehouseGuides: Record<string, PageGuideConfig> = {
  '/Warehouse/intro': {
    id: 'warehouse-intro',
    title: 'Giới thiệu phân hệ Quản Lý Kho & Hậu Cần',
    description:
      'Quản lý danh mục hàng hóa, nhà cung cấp, đề xuất mua hàng, nhập kho, xuất nhập tồn, công nợ và sổ cái kho.',
    steps: [
      {
        title: 'Quy trình nghiệp vụ kho',
        items: [
          '1. Khai báo Sản phẩm & Nhà cung cấp -> 2. Lập Yêu cầu nhập hàng -> 3. Tạo Phiếu nhập kho -> 4. Theo dõi Xuất nhập tồn & Công nợ.',
        ],
      },
      {
        title: 'Điều hướng nhanh',
        items: ['Chọn từng chức năng trên menu bên trái để thao tác nghiệp vụ kho tương ứng.'],
      },
    ],
  },
  '/Warehouse/product': {
    id: 'warehouse-product',
    title: 'Danh sách sản phẩm trong kho',
    description:
      'Quản lý toàn bộ SKU xe máy và phụ tùng: thông số, giá nhập, giá bán, tồn kho hiện tại và trạng thái.',
    steps: [
      {
        title: 'Tìm kiếm & lọc sản phẩm',
        items: ['Lọc theo tên, mã SKU, danh mục, thương hiệu hoặc trạng thái kinh doanh.'],
      },
      {
        title: 'Thêm mới hoặc cập nhật sản phẩm',
        items: ['Nhấn Thêm sản phẩm để khai báo SKU mới, hoặc chọn Sửa để cập nhật giá và thông số.'],
      },
    ],
  },
  '/Warehouse/product/category': {
    id: 'warehouse-product-category',
    title: 'Danh mục loại sản phẩm',
    description: 'Phân nhóm sản phẩm theo loại để dễ quản lý tồn kho và thống kê báo cáo.',
    steps: [
      {
        title: 'Thêm / sửa loại sản phẩm',
        items: ['Nhấn Thêm mới để tạo danh mục mới hoặc chỉnh sửa danh mục hiện có.'],
      },
    ],
  },
  '/Warehouse/product/brand': {
    id: 'warehouse-product-brand',
    title: 'Quản lý thương hiệu',
    description: 'Quản lý danh sách thương hiệu xe và phụ tùng (Honda, Yamaha, Suzuki...) trên hệ thống.',
    steps: [
      {
        title: 'Tìm kiếm thương hiệu',
        items: ['Sử dụng thanh tìm kiếm để lọc nhanh theo tên thương hiệu hoặc xuất xứ.'],
      },
      {
        title: 'Thêm mới hoặc chỉnh sửa',
        items: ['Nhấn Thêm mới để nhập tên, xuất xứ, logo thương hiệu và nhấn Lưu.'],
      },
    ],
  },
  '/Warehouse/supplier': {
    id: 'warehouse-supplier',
    title: 'Quản lý nhà cung cấp',
    description: 'Lưu trữ thông tin nhà cung cấp, người liên hệ, mã số thuế và điều khoản thanh toán.',
    steps: [
      {
        title: 'Tra cứu nhà cung cấp',
        items: ['Tìm kiếm theo tên NCC, mã NCC, số điện thoại hoặc trạng thái hợp tác.'],
      },
      {
        title: 'Thêm mới hoặc cập nhật NCC',
        items: ['Nhấn Thêm nhà cung cấp, điền đầy đủ thông tin liên hệ và lưu lại.'],
      },
    ],
  },
  '/Warehouse/supplier-contract': {
    id: 'warehouse-supplier-contract',
    title: 'Hợp đồng nhà cung cấp',
    description: 'Quản lý hợp đồng cung ứng hàng hóa, chiết khấu và hạn mức công nợ với từng nhà cung cấp.',
    steps: [
      {
        title: 'Tra cứu hợp đồng',
        items: ['Lọc theo nhà cung cấp, mã hợp đồng hoặc thời hạn hiệu lực.'],
      },
      {
        title: 'Xem trước & in hợp đồng',
        items: ['Mở bản xem trước để kiểm tra chi tiết điều khoản hoặc in lưu hồ sơ.'],
      },
    ],
  },
  '/Warehouse/supplier-contract/preview/:id?': {
    id: 'warehouse-supplier-contract-preview',
    title: 'Xem trước hợp đồng nhà cung cấp',
    description: 'Hiển thị bản in chuẩn của hợp đồng với nhà cung cấp để rà soát và xuất PDF.',
    steps: [
      {
        title: 'Kiểm tra điều khoản',
        items: ['Đối chiếu thông tin hai bên, bảng giá và điều khoản thanh toán.'],
      },
    ],
  },
  '/Warehouse/purchase-request': {
    id: 'warehouse-purchase-request',
    title: 'Yêu cầu nhập hàng',
    description: 'Lập và duyệt đề xuất nhập thêm xe/phụ tùng khi tồn kho xuống thấp hoặc theo kế hoạch kinh doanh.',
    steps: [
      {
        title: 'Tạo yêu cầu nhập hàng',
        items: ['Nhấn Tạo yêu cầu, chọn nhà cung cấp, danh sách sản phẩm và số lượng cần nhập.'],
      },
      {
        title: 'Duyệt & chuyển thành phiếu nhập',
        items: ['Sau khi được duyệt, sử dụng yêu cầu này làm căn cứ lập Phiếu nhập kho khi hàng về.'],
      },
    ],
  },
  '/Warehouse/input': {
    id: 'warehouse-input',
    title: 'Phiếu nhập kho',
    description: 'Ghi nhận hàng hóa thực tế nhập vào kho từ nhà cung cấp, tự động cộng tồn kho và ghi nhận công nợ.',
    steps: [
      {
        title: 'Tạo phiếu nhập kho',
        items: [
          'Nhấn Tạo phiếu nhập, chọn nhà cung cấp (hoặc chọn từ Yêu cầu nhập hàng đã duyệt).',
          'Nhập số lượng, đơn giá nhập, số khung/số máy (nếu là xe) và kiểm tra tổng tiền.',
        ],
      },
      {
        title: 'Xác nhận nhập kho',
        items: ['Kiểm tra lại số liệu và nhấn Lưu/Xác nhận để hệ thống cập nhật tồn kho ngay lập tức.'],
      },
    ],
    notes: ['Số lượng và đơn giá trên phiếu nhập ảnh hưởng trực tiếp đến giá vốn bình quân và công nợ NCC.'],
  },
  '/Warehouse/returns': {
    id: 'warehouse-returns',
    title: 'Phiếu trả hàng nhà cung cấp',
    description: 'Lập phiếu xuất trả hàng lỗi, hàng không đúng quy cách lại cho nhà cung cấp và giảm trừ công nợ.',
    steps: [
      {
        title: 'Lập phiếu trả hàng',
        items: ['Chọn phiếu nhập hoặc nhà cung cấp, chọn sản phẩm trả lại, nhập số lượng và lý do trả.'],
      },
      {
        title: 'Xác nhận xuất trả',
        items: ['Lưu phiếu để hệ thống trừ tồn kho và đối trừ công nợ với nhà cung cấp.'],
      },
    ],
  },
  '/Warehouse/debt': {
    id: 'warehouse-debt',
    title: 'Quản lý công nợ kho',
    description: 'Theo dõi công nợ phải trả nhà cung cấp và lịch sử các lần thanh toán công nợ.',
    steps: [
      {
        title: 'Kiểm tra công nợ NCC',
        items: ['Lọc theo nhà cung cấp hoặc trạng thái còn nợ / quá hạn thanh toán.'],
      },
      {
        title: 'Thanh toán công nợ',
        items: ['Chọn khoản nợ, nhập số tiền thanh toán và lưu chứng từ chi trả.'],
      },
    ],
  },
  '/Warehouse/in-out-stock': {
    id: 'warehouse-in-out-stock',
    title: 'Báo cáo Xuất - Nhập - Tồn kho',
    description: 'Tổng hợp tồn đầu kỳ, tổng nhập trong kỳ, tổng xuất trong kỳ và tồn cuối kỳ theo từng sản phẩm.',
    steps: [
      {
        title: 'Chọn kỳ báo cáo',
        items: ['Chọn khoảng thời gian và lọc theo nhóm sản phẩm hoặc thương hiệu.'],
      },
      {
        title: 'Đối chiếu số liệu',
        items: ['Kiểm tra biến động nhập/xuất để phát hiện chênh lệch tồn kho kịp thời.'],
      },
    ],
  },
  '/Warehouse/ledger': {
    id: 'warehouse-ledger',
    title: 'Sổ cái kho / Thẻ kho',
    description: 'Truy vết chi tiết từng giao dịch nhập, xuất, điều chỉnh tồn kho theo dòng thời gian của mỗi sản phẩm.',
    steps: [
      {
        title: 'Chọn sản phẩm & thời gian',
        items: ['Lọc theo mã SKU/tên sản phẩm và khoảng ngày để xem lịch sử biến động tồn kho.'],
      },
    ],
  },
  '/Warehouse/inventory-settings': {
    id: 'warehouse-inventory-settings',
    title: 'Cấu hình kho & định mức tồn',
    description: 'Thiết lập ngưỡng tồn kho tối thiểu, tối đa để hệ thống tự động cảnh báo khi sắp hết hàng.',
    steps: [
      {
        title: 'Thiết lập định mức cảnh báo',
        items: ['Cập nhật số lượng tồn tối thiểu/tối đa mặc định hoặc theo từng nhóm hàng và nhấn Lưu.'],
      },
    ],
  },
};
