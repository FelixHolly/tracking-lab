package com.trackinglab.store;

import java.lang.reflect.RecordComponent;
import java.time.Instant;
import java.util.Set;

final class StorableTypes {

    private static final Set<Class<?>> ALLOWED = Set.of(KeyedHash.class, Instant.class, int.class, long.class, boolean.class);

    private StorableTypes() {}

    static void requireStorable(Class<? extends Record> type) {
        for (RecordComponent component : type.getRecordComponents()) {
            Class<?> componentType = component.getType();
            if (ALLOWED.contains(componentType) || componentType.isEnum()) {
                continue;
            }
            if (componentType.isRecord()) {
                requireStorable(componentType.asSubclass(Record.class));
                continue;
            }
            throw new IllegalArgumentException("%s.%s has type %s, which could hold a raw visitor value"
                    .formatted(type.getSimpleName(), component.getName(), componentType.getSimpleName()));
        }
    }
}
