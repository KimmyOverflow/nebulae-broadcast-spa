import './passphrase-strength-indicator.css'

import { type ZxcvbnResult } from "@zxcvbn-ts/core"
import { type ComponentPropsWithoutRef } from "react"
import { RippleWrapper } from "../../pixely-ui"
import { AnchoredPopover } from "../../pixely-ui/components/DataDisplay/Popover"

interface PassphraseStrengthIndicatorProps extends ComponentPropsWithoutRef<'div'> {
    zxcvbnResult: ZxcvbnResult
    showSuggestions?: boolean
}

export const PassphraseStrengthIndicator: React.FC<PassphraseStrengthIndicatorProps> = ({
    zxcvbnResult,
    showSuggestions,
    ...divProps
}) => {
    return (
        <AnchoredPopover
            placement='top_end'
            offset={8}
            in={showSuggestions}
            bubbleColor='#333'
            onClick={ev => ev.stopPropagation()}
            content={
                <div style={{ fontSize: '13px' }}>
                    <p>密码强度：{['弱弱', '弱', '中', '强', '强强'][zxcvbnResult.score]}</p>
                    <p style={{ fontWeight: '700' }}>{zxcvbnResult.feedback.warning}</p>
                    {zxcvbnResult.feedback.suggestions.map(entry => <p style={{ opacity: '.67' }}>·{entry}</p>)}
                </div>
            }
        >
            {ref =>
                <RippleWrapper
                    ref={node => { ref.current = node }}
                    style={{ height: '100%' }}
                    {...divProps}
                >
                    <div className='register-panel__form__fields__indicator'>
                        {[0, 1, 2, 3, 4].map(i =>
                            <div
                                key={i}
                                style={zxcvbnResult.score >= i
                                    ? { backgroundColor: 'white', transform: 'none' }
                                    : undefined
                                }
                            />
                        )}
                    </div>
                </RippleWrapper>
            }
        </AnchoredPopover>
    )
}
