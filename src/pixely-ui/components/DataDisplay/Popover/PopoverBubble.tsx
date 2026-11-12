import type { ComponentPropsWithoutRef, CSSProperties } from 'react'
import '../../../global.css'
import type { PopoverPlacement } from '.'

export interface PopoverBubbleProps extends ComponentPropsWithoutRef<'div'> {
    bubbleColor?: CSSProperties['color'],
    placement?: PopoverPlacement,
    arrowOffset?: number,
    children?: React.ReactNode
}

export const PopoverBubble: React.FC<PopoverBubbleProps> = ({
    bubbleColor = 'white',
    placement = 'top',
    arrowOffset = 0,
    children,
    style,
    ...divProps
}: PopoverBubbleProps) => {
    let containerStyle: React.CSSProperties = {}
    let svgStyle: React.CSSProperties = {}

    svgStyle.color = bubbleColor
    switch(placement) {
        case 'top':
        case 'top_start':
        case 'top_end':
            containerStyle.flexDirection = 'column'
            svgStyle.marginTop = '-8px'
            break
        case 'left':
        case 'left_start':
        case 'left_end':
            containerStyle.flexDirection = 'row'
            svgStyle.marginLeft = '-8px'
            break
        case 'right':
        case 'right_start':
        case 'right_end':
            containerStyle.flexDirection = 'row-reverse'
            svgStyle.marginRight = '-8px'
            break
        case 'bottom':
        case 'bottom_start':
        case 'bottom_end':
            containerStyle.flexDirection = 'column-reverse'
            svgStyle.marginBottom = '-8px'
            break
        default:
            containerStyle.flexDirection = 'column'
    }
    switch(placement) {
        case 'top_start':
        case 'bottom_start':
            svgStyle.marginLeft = `min(calc(50% - 8px), ${-8 + arrowOffset}px)`
            break
        case 'top_end':
        case 'bottom_end':
            svgStyle.marginRight = `min(calc(50% - 8px), ${-8 + arrowOffset}px)`
            break
        case 'left_start':
        case 'right_start':
            svgStyle.marginTop = `min(calc(50% - 8px), ${-8 + arrowOffset}px)`
            break
        case 'left_end':
        case 'right_end':
            svgStyle.marginBottom = `min(calc(50% - 8px), ${-8 + arrowOffset}px)`
            break
        default:
            break
    }

    return (
        <div
            className='PixelyUI PixelyPopoverBubble-Container'
            style={{ ...style, ...containerStyle }}
            {...divProps}
        >
            <div className='PixelyUI PixelyPopoverBubble-Content' style={{ backgroundColor: bubbleColor }}>
                {children}
            </div>
            <div className='PixelyUI PixelyPopoverBubble-ArrowContainer'>
                <svg width='16' height='16' className='PixelyUI PixelyPopoverBubble-Arrow' style={svgStyle}>
                    <path d='M8 0 L16 8 L8 16 L0 8 Z' fill='currentColor' />
                </svg>
            </div>
        </div>
    )
}

export default PopoverBubble
