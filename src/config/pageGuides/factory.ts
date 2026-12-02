import type { PageGuideConfig } from './types';

export const factoryGuides: Record<string, PageGuideConfig> = {
  '/factory/workshop/banner': {
    id: 'factory-banner',
    title: 'Giới thiệu phân hệ Dịch Vụ & Xưởng Sửa Chữa',
    description:
      'Không gian làm việc của Cố vấn dịch vụ và Kỹ thuật viên: tiếp nhận lịch hẹn, điều phối sửa chữa, bảo hành và thu ngân.',
    steps: [
      {
        title: 'Quy trình vận hành xưởng chuẩn',
        items: [
          '1. Tiếp nhận Lịch hẹn từ khách hàng -> 2. Lập Phiếu sửa chữa -> 3. Kỹ thuật viên thực hiện -> 4. Thu ngân thanh toán tại quầy.',
        ],
      },
      {
        title: 'Điều hướng nhanh',
        items: ['Sử dụng menu bên trái để mở Tổng quan xưởng, Lịch hẹn, Bảng sửa chữa hoặc Quầy thu ngân.'],
      },
    ],
  },
  '/factory/workshop/dashboard': {
    id: 'factory-dashboard',
    title: 'Tổng quan xưởng dịch vụ',
    description:
      'Theo dõi nhanh số lượng xe đang sửa chữa, lịch hẹn hôm nay, tình trạng bàn nâng và doanh thu xưởng.',
    steps: [
      {
        title: 'Kiểm tra lịch hẹn & xe chờ',
        items: ['Xem các lịch hẹn sắp tới trong ngày để chuẩn bị khu vực tiếp nhận.'],
      },
      {
        title: 'Theo dõi tiến độ sửa chữa',
        items: ['Giám sát số phiếu đang chờ, đang thực hiện và đã hoàn tất chờ giao xe.'],
      },
    ],
  },
  '/factory/workshop/appointments': {
    id: 'factory-appointments',
    title: 'Quản lý lịch hẹn dịch vụ',
    description:
      'Tiếp nhận, xác nhận hoặc hủy các lịch đặt hẹn bảo dưỡng, sửa chữa xe từ khách hàng.',
    steps: [
      {
        title: 'Lọc & tìm kiếm lịch hẹn',
        items: ['Lọc theo trạng thái (Chờ xác nhận, Đã xác nhận, Đã hủy), loại dịch vụ hoặc ngày hẹn.'],
      },
      {
        title: 'Xác nhận hoặc tạo mới lịch hẹn',
        items: [
          'Nhấn nút Xác nhận để duyệt lịch hẹn khách đặt online, hoặc nhấn Thêm mới khi khách gọi điện đặt lịch.',
          'Khi khách đến xưởng, có thể chuyển tiếp sang lập phiếu sửa chữa.',
        ],
      },
    ],
  },
  '/factory/workshop/warranty-catalog': {
    id: 'factory-warranty-catalog',
    title: 'Danh mục bảo hành',
    description:
      'Quản lý các hạng mục, điều kiện và thời hạn bảo hành tiêu chuẩn cho từng dòng xe và phụ tùng.',
    steps: [
      {
        title: 'Tra cứu danh mục bảo hành',
        items: ['Tìm kiếm theo tên hạng mục hoặc thời hạn bảo hành.'],
      },
      {
        title: 'Thêm mới hoặc cập nhật',
        items: ['Nhấn Thêm mới để khai báo hạng mục bảo hành mới, nhập thời hạn (tháng/km) và lưu lại.'],
      },
    ],
  },
  '/factory/workshop/repair': {
    id: 'factory-repair',
    title: 'Quản lý sửa chữa (Workshop)',
    description:
      'Điều phối phiếu sửa chữa từ lúc tiếp nhận xe, phân công kỹ thuật viên, xuất phụ tùng đến khi hoàn tất.',
    steps: [
      {
        title: 'Tiếp nhận & tạo phiếu sửa chữa',
        items: ['Nhấn Tạo phiếu mới, nhập thông tin khách hàng, biển số xe và tình trạng tiếp nhận.'],
      },
      {
        title: 'Cập nhật tiến độ & hạng mục',
        items: [
          'Mở chi tiết phiếu để thêm công việc sửa chữa, phụ tùng thay thế và gán kỹ thuật viên phụ trách.',
          'Chuyển trạng thái phiếu sang Hoàn thành khi xe đã sửa xong và kiểm tra chất lượng.',
        ],
      },
    ],
  },
  '/factory/workshop/repair/:id': {
    id: 'factory-repair-detail',
    title: 'Chi tiết phiếu sửa chữa',
    description:
      'Theo dõi và cập nhật chi tiết từng hạng mục công việc, vật tư phụ tùng và trạng thái của phiếu sửa chữa.',
    steps: [
      {
        title: 'Cập nhật công việc & phụ tùng',
        items: ['Thêm hoặc điều chỉnh số lượng phụ tùng, tiền công và ghi chú kỹ thuật.'],
      },
      {
        title: 'Chuyển trạng thái xử lý',
        items: ['Cập nhật trạng thái phiếu (Đang sửa -> Hoàn tất) để chuyển sang bộ phận thu ngân.'],
      },
    ],
  },
  '/factory/workshop/warranty': {
    id: 'factory-warranty',
    title: 'Yêu cầu bảo hành',
    description:
      'Tiếp nhận và xử lý các yêu cầu bảo hành xe, phụ tùng từ khách hàng theo chính sách của cửa hàng.',
    steps: [
      {
        title: 'Kiểm tra danh sách yêu cầu',
        items: ['Lọc yêu cầu theo trạng thái Chờ duyệt, Đang xử lý hoặc Đã hoàn tất.'],
      },
      {
        title: 'Thẩm định & duyệt bảo hành',
        items: ['Mở chi tiết yêu cầu để kiểm tra thông tin mua hàng/bảo hành và ra quyết định duyệt.'],
      },
    ],
  },
  '/factory/workshop/warranty/:id': {
    id: 'factory-warranty-detail',
    title: 'Chi tiết yêu cầu bảo hành',
    description:
      'Xem hồ sơ bảo hành chi tiết, hình ảnh lỗi, lịch sử đối chiếu và cập nhật kết quả xử lý.',
    steps: [
      {
        title: 'Kiểm tra điều kiện bảo hành',
        items: ['Đối chiếu thời hạn bảo hành, số km và mô tả lỗi thực tế.'],
      },
      {
        title: 'Cập nhật kết quả',
        items: ['Ghi nhận phương án xử lý (Thay thế / Sửa chữa / Từ chối) và lưu trạng thái.'],
      },
    ],
  },
  '/factory/workshop/history': {
    id: 'factory-history',
    title: 'Lịch sử bảo hành & khiếu nại',
    description:
      'Tra cứu lịch sử các ca bảo hành và phản hồi khiếu nại của khách hàng đã được xử lý.',
    steps: [
      {
        title: 'Tìm kiếm lịch sử',
        items: ['Lọc theo mã hồ sơ, tên khách hàng, biển số xe hoặc khoảng thời gian.'],
      },
      {
        title: 'Xem lại kết quả xử lý',
        items: ['Mở từng hồ sơ để xem chi tiết nguyên nhân và hướng giải quyết trước đó.'],
      },
    ],
  },
  '/factory/workshop/repair-history': {
    id: 'factory-repair-history',
    title: 'Lịch sử sửa chữa',
    description:
      'Lưu trữ và tra cứu toàn bộ hồ sơ các lần xe vào xưởng sửa chữa, bảo dưỡng.',
    steps: [
      {
        title: 'Tra cứu theo xe hoặc khách hàng',
        items: ['Nhập biển số xe, tên khách hàng hoặc ngày sửa chữa để tìm kiếm nhanh.'],
      },
      {
        title: 'Xem chi tiết hoặc tạo mới',
        items: ['Nhấn vào dòng lịch sử để xem các hạng mục đã làm, hoặc nhấn Tạo mới để ghi nhận thủ công.'],
      },
    ],
  },
  '/factory/workshop/repair-history/create': {
    id: 'factory-repair-history-create',
    title: 'Tạo lịch sử sửa chữa',
    description: 'Nhập mới hồ sơ sửa chữa xe vào hệ thống lưu trữ lịch sử xưởng.',
    steps: [
      {
        title: 'Điền thông tin xe & khách hàng',
        items: ['Chọn thông tin xe, số km và ngày thực hiện dịch vụ.'],
      },
      {
        title: 'Lưu hồ sơ',
        items: ['Nhập đầy đủ hạng mục công việc, chi phí và nhấn Lưu để hoàn tất.'],
      },
    ],
  },
  '/factory/workshop/repair-history/repair/:id': {
    id: 'factory-repair-history-detail',
    title: 'Chi tiết lịch sử sửa chữa',
    description: 'Xem đầy đủ thông tin phiếu sửa chữa đã lưu trong lịch sử.',
    steps: [
      {
        title: 'Kiểm tra hạng mục đã thực hiện',
        items: ['Xem danh sách phụ tùng thay thế, tiền công và tổng chi phí thanh toán.'],
      },
    ],
  },
  '/factory/workshop/counter/payment': {
    id: 'factory-counter-payment',
    title: 'Thu ngân & Thanh toán tại quầy',
    description:
      'Quản lý danh sách phiếu sửa chữa chờ thanh toán tại quầy thu ngân và xuất hóa đơn dịch vụ.',
    steps: [
      {
        title: 'Chọn phiếu cần thanh toán',
        items: ['Tìm kiếm phiếu đã hoàn tất sửa chữa trong danh sách chờ thanh toán.'],
      },
      {
        title: 'Xác nhận thu tiền',
        items: [
          'Kiểm tra tổng tiền, áp dụng khuyến mãi/voucher (nếu có), chọn hình thức thanh toán (Tiền mặt/Chuyển khoản) và xác nhận.',
        ],
      },
    ],
  },
  '/factory/statistics': {
    id: 'factory-statistics',
    title: 'Thống kê xưởng dịch vụ',
    description:
      'Thống kê doanh thu dịch vụ, số lượng lượt xe, hiệu suất kỹ thuật viên và phụ tùng tiêu thụ.',
    steps: [
      {
        title: 'Chọn khoảng thời gian thống kê',
        items: ['Lọc theo ngày, tuần, tháng hoặc khoảng thời gian tùy chọn.'],
      },
      {
        title: 'Phân tích số liệu',
        items: ['Theo dõi biểu đồ doanh thu dịch vụ và top phụ tùng sử dụng nhiều nhất.'],
      },
    ],
  },
};
