// 关闭标签页时提醒用户的示例代码：
// useEffect(() => {
//     window.addEventListener("beforeunload", (event) => {
//         // Cancel the event as stated by the standard.
//         event.preventDefault();
//         // Chrome requires returnValue to be set.
//         event.returnValue = "";
//     })
// })

import type { BindingData } from ".."

export const RegisterBinding: React.FC<{ onFinish: (data: BindingData) => void }> = () => {
    return (
        <></>
    )
}
