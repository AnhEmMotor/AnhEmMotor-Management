import type { PageGuideConfig } from './types';

export const orderGuides: Record<string, PageGuideConfig> = {
  '/Order/intro': {
    id: 'order-intro',
    title: 'Giới thiệu phân hệ Đơn hàng & Vận chuyển',
    description:
      'Quản lý trọn vẹn quy trình bán hàng: tạo đơn tại quầy, xử lý đơn hàng, đặt cọc, hóa đơn, đổi trả, hợp đồng và điều phối vận chuyển.',
    steps: [
      {
        title: 'Quy trình xử lý đơn hàng',
        items: [
          '1. Tạo đơn nháp / đơn bán hàng -> 2. Xác nhận đặt cọc / thanh toán -> 3. Xuất hóa đơn & Hợp đồng -> 4. Giao nhận & Vận chuyển.',
        ],
      },
      {
        title: 'Chọn chức năng trên menu',
        items: ['Sử dụng menu bên trái để mở các màn hình Đơn hàng, Sản phẩm hoặc Vận chuyển.'],
      },
    ],
  },
  '/Order/management/draft': {
    id: 'order-draft',
    title: 'Đơn hàng nháp & Tạo đơn tại quầy',
    description:
      'Tạo nhanh đơn hàng mới tại quầy cho khách hàng, lưu nháp hoặc chuyển thành đơn hàng chính thức.',
    steps: [
      {
        title: 'Chọn khách hàng & sản phẩm',
        items: ['Tìm chọn khách hàng (hoặc thêm nhanh khách mới), chọn xe/phụ tùng đưa vào giỏ đơn.'],
      },
      {
        title: 'Áp dụng khuyến mãi & Thanh toán',
        items: [
          'Kiểm tra số lượng, chiết khấu, tiền đặt cọc và phương thức thanh toán.',
          'Nhấn Lưu nháp để giữ đơn tạm hoặc Xác nhận tạo đơn để đẩy vào quy trình xử lý.',
        ],
      },
    ],
  },
  '/Order/management/order': {
    id: 'order-list',
    title: 'Danh sách đơn hàng',
    description:
      'Theo dõi toàn bộ đơn hàng trên hệ thống, cập nhật trạng thái xử lý, thanh toán và giao hàng.',
    steps: [
      {
        title: 'Tìm kiếm & lọc đơn hàng',
        items: ['Lọc theo mã đơn hàng, tên khách hàng, trạng thái đơn hoặc khoảng ngày tạo.'],
      },
      {
        title: 'Xử lý & cập nhật trạng thái',
        items: [
          'Mở chi tiết đơn hàng để kiểm tra thông tin sản phẩm, lịch sử thanh toán và chuyển trạng thái xử lý.',
        ],
      },
    ],
    notes: ['Kiểm tra kỹ thông tin thanh toán/đặt cọc trước khi xác nhận hoàn tất giao xe.'],
  },
  '/Order/management/deposit-settings': {
    id: 'order-deposit-settings',
    title: 'Cấu hình đặt cọc',
    description:
      'Thiết lập tỷ lệ phần trăm hoặc số tiền đặt cọc tối thiểu và thời hạn giữ xe cho đơn hàng.',
    steps: [
      {
        title: 'Điều chỉnh tham số đặt cọc',
        items: ['Cập nhật mức tiền cọc mặc định, thời gian giữ đơn chờ thanh toán.'],
      },
      {
        title: 'Lưu cấu hình',
        items: ['Nhấn Lưu để áp dụng quy tắc đặt cọc cho các đơn hàng mới.'],
      },
    ],
  },
  '/Order/management/invoice': {
    id: 'order-invoice',
    title: 'Quản lý hóa đơn đơn hàng',
    description: 'Tra cứu, kiểm tra và in hóa đơn bán hàng phát sinh từ các đơn hàng.',
    steps: [
      {
        title: 'Tìm kiếm hóa đơn',
        items: ['Lọc theo mã hóa đơn, mã đơn hàng, khách hàng hoặc trạng thái thanh toán.'],
      },
      {
        title: 'Xem chi tiết & in hóa đơn',
        items: ['Mở hóa đơn để kiểm tra các dòng hàng, tiền thuế VAT và thực hiện in chứng từ.'],
      },
    ],
  },
  '/Order/management/returns': {
    id: 'order-returns',
    title: 'Quản lý đổi trả hàng',
    description: 'Tiếp nhận, kiểm tra và duyệt các phiếu yêu cầu đổi/trả hàng từ khách hàng.',
    steps: [
      {
        title: 'Tra cứu phiếu đổi trả',
        items: ['Lọc theo mã phiếu, mã đơn hàng gốc hoặc trạng thái duyệt.'],
      },
      {
        title: 'Tạo hoặc duyệt phiếu đổi trả',
        items: ['Nhấn Tạo phiếu trả hàng hoặc mở chi tiết phiếu để xác nhận lý do và hoàn tiền.'],
      },
    ],
  },
  '/Order/management/returns/detail/:id?': {
    id: 'order-returns-detail',
    title: 'Chi tiết phiếu đổi trả hàng',
    description: 'Xem hoặc lập chi tiết sản phẩm đổi trả, số lượng, lý do và phương án hoàn tiền.',
    steps: [
      {
        title: 'Kiểm tra thông tin đổi trả',
        items: ['Đối chiếu sản phẩm trả lại, tình trạng hàng và số tiền cần hoàn/bù trừ.'],
      },
      {
        title: 'Xác nhận xử lý',
        items: ['Lưu thông tin hoặc duyệt hoàn tất phiếu đổi trả.'],
      },
    ],
  },
  '/Order/management/contract': {
    id: 'order-contract',
    title: 'Hợp đồng đơn hàng',
    description: 'Quản lý hợp đồng mua bán gắn với đơn hàng, theo dõi trạng thái ký và thanh toán.',
    steps: [
      {
        title: 'Tìm kiếm hợp đồng',
        items: ['Tìm theo số hợp đồng, mã đơn hàng hoặc tên khách hàng.'],
      },
      {
        title: 'Xem trước & in hợp đồng',
        items: ['Mở bản xem trước để kiểm tra nội dung điều khoản trước khi in ký kết.'],
      },
    ],
  },
  '/Order/management/contract/preview/:id?': {
    id: 'order-contract-preview',
    title: 'Xem trước hợp đồng đơn hàng',
    description: 'Hiển thị mẫu hợp đồng mua bán chuẩn để kiểm tra và in ấn giao khách hàng.',
    steps: [
      {
        title: 'Rà soát thông tin hợp đồng',
        items: ['Kiểm tra thông tin khách hàng, số khung/số máy xe, giá bán và điều khoản.'],
      },
      {
        title: 'In hoặc xuất PDF',
        items: ['Sử dụng nút In / Xuất PDF ở phía trên trang.'],
      },
    ],
  },
  '/Order/product/list': {
    id: 'order-product-list',
    title: 'Danh sách sản phẩm (Đơn hàng)',
    description: 'Tra cứu nhanh danh mục xe và phụ tùng, giá bán niêm yết và tình trạng tồn kho để tư vấn khách.',
    steps: [
      {
        title: 'Tìm kiếm sản phẩm',
        items: ['Tìm theo tên sản phẩm, mã SKU, danh mục hoặc thương hiệu.'],
      },
      {
        title: 'Kiểm tra giá & tồn kho',
        items: ['Xem giá bán hiện hành và số lượng có sẵn trước khi lên đơn hàng.'],
      },
    ],
  },
  '/Order/product/category': {
    id: 'order-product-category',
    title: 'Danh mục loại sản phẩm',
    description: 'Xem và quản lý phân loại sản phẩm (Xe máy, Phụ tùng, Phụ kiện...) phục vụ tìm kiếm lên đơn.',
    steps: [
      {
        title: 'Quản lý danh mục',
        items: ['Tìm kiếm, thêm mới hoặc chỉnh sửa tên và mô tả loại sản phẩm.'],
      },
    ],
  },
  '/Order/logistics/dashboard': {
    id: 'order-logistics-dashboard',
    title: 'Tổng quan vận chuyển (Logistics)',
    description:
      'Giám sát tổng quan tình trạng giao hàng: số đơn đang giao, giao thành công, trễ hẹn và hiệu suất vận chuyển.',
    steps: [
      {
        title: 'Theo dõi chỉ số giao nhận',
        items: ['Kiểm tra số lượng vận đơn theo từng trạng thái để kịp thời điều phối shipper/đơn vị vận chuyển.'],
      },
    ],
  },
  '/Order/logistics/tracking': {
    id: 'order-logistics-tracking',
    title: 'Theo dõi vận đơn',
    description: 'Tra cứu hành trình giao hàng chi tiết của từng vận đơn và cập nhật trạng thái giao nhận.',
    steps: [
      {
        title: 'Tìm kiếm vận đơn',
        items: ['Nhập mã vận đơn, mã đơn hàng hoặc SĐT người nhận để tra cứu.'],
      },
      {
        title: 'Cập nhật tiến độ giao hàng',
        items: ['Xem lịch sử di chuyển và cập nhật trạng thái khi giao thành công hoặc gặp sự cố.'],
      },
    ],
  },
  '/Order/statistics': {
    id: 'order-statistics',
    title: 'Thống kê đơn hàng',
    description: 'Phân tích số lượng đơn hàng, tỷ lệ hoàn thành, hủy đơn và doanh thu theo thời gian.',
    steps: [
      {
        title: 'Chọn khoảng thời gian',
        items: ['Lọc theo ngày, tháng hoặc quý để xem biểu đồ thống kê đơn hàng.'],
      },
    ],
  },
};
