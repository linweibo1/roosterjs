import { isEntityDelimiter, isEntityElement } from '../../domUtils/entityUtils';
import type {
    DomToModelContext,
    ElementProcessor,
    ElementProcessorMap,
} from 'roosterjs-content-model-types';

/**
 * @internal
 * @param group
 * @param element
 * @param context
 */
export const elementProcessor: ElementProcessor<HTMLElement> = (group, element, context) => {
    const tagName = element.tagName.toLowerCase() as keyof ElementProcessorMap;
    const processor = (tryGetProcessorForEntity(element, context) ||
        tryGetProcessorForDelimiter(element, context) ||
        context.elementProcessors[tagName] ||
        (tagName.indexOf(':') >= 0 && context.elementProcessors.child) ||
        context.elementProcessors['*']) as ElementProcessor<Node>;
    processor(group, element, context);
};

function tryGetProcessorForEntity(element: HTMLElement, context: DomToModelContext) {
    // todo: xmail: 编辑器注册了音频专用处理器时音频交给它（转为卡片展示），判定先于只读：历史内容中的音频带 `contenteditable="false"`
    if (element.tagName == 'AUDIO' && context.elementProcessors.audio) {
        return context.elementProcessors.audio;
    }

    return isEntityElement(element) || element.contentEditable == 'false' // For readonly element, treat as an entity
        ? context.elementProcessors.entity
        : null;
}

function tryGetProcessorForDelimiter(element: HTMLElement, context: DomToModelContext) {
    return isEntityDelimiter(element) ? context.elementProcessors.delimiter : null;
}
