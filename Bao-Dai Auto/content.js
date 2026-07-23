document.addEventListener("DOMContentLoaded", function () {
    let inputField = document.getElementById("keyInput");

    if (inputField) {
        // Tạm thời đổi type="text" để nhập dữ liệu
        inputField.setAttribute("type", "text");

        // Gán giá trị
        inputField.value = "domiking";

        // Kích hoạt sự kiện input
        inputField.dispatchEvent(new Event('input', { bubbles: true }));

        // Đổi lại type="password" sau 500ms
        setTimeout(() => {
            inputField.setAttribute("type", "password");
        }, 500);
    } else {
        console.log("Không tìm thấy ô nhập key!");
    }
});
