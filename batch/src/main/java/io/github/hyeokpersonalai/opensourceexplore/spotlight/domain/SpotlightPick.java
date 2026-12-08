package io.github.hyeokpersonalai.opensourceexplore.spotlight.domain;

public record SpotlightPick(
        String pickId, String technology, SlotType slotType, String repositoryId) {

    public enum SlotType {
        CORE,
        RELATED_PROJECT,
        RELATED_TOOL,
        TRENDING
    }
}
